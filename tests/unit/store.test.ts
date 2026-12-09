import { beforeEach, describe, expect, it } from "vitest";
import { getVariant } from "@/lib/catalog/products";
import { StockConflictError, InvalidTransitionError, EmailTakenError, CommerceError } from "@/lib/services/errors";
import {
  authenticate,
  cancelOrder,
  confirmOrderPayment,
  createOrder,
  createUser,
  getAvailableStock,
  getDemoUser,
  getOrderByTracking,
  getShowcaseStore,
  listOrdersForUser,
  releaseExpiredReservations,
  resetShowcaseStore,
  updateShipmentStage,
  updateVariantStock,
} from "@/lib/services/local/store";
import type { CustomerDetails } from "@/lib/services/types";

const customer: CustomerDetails = {
  fullName: "Test Customer",
  phone: "+90 555 000 0000",
  email: "customer@campoliga.demo",
  city: "İstanbul",
  district: "Kadıköy",
  addressLine: "Test Sok. No: 1",
};

function stockAvailable(sku: string): number {
  return getAvailableStock(sku);
}

beforeEach(() => {
  resetShowcaseStore();
});

describe("showcase inventory", () => {
  it("seeds all 616 variants with deterministic stock", () => {
    expect(getShowcaseStore().stock.size).toBe(616);
  });

  it("reserves stock atomically for 30 minutes", () => {
    const user = getDemoUser("customer");
    const variant = getVariant("GIR-HOME-MEN-FAN-M");
    expect(variant).toBeTruthy();
    updateVariantStock("GIR-HOME-MEN-FAN-M", 5);
    const before = stockAvailable("GIR-HOME-MEN-FAN-M");

    const { order, replay } = createOrder({
      userId: user.id,
      items: [{ sku: "GIR-HOME-MEN-FAN-M", quantity: 1 }],
      customer,
      idempotencyKey: "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa",
    });

    expect(replay).toBe(false);
    expect(order.status).toBe("pending_payment");
    expect(order.trackingCode).toMatch(/^CL-\d{4}-\d{4}$/);
    expect(order.reservationExpiresAt).toBeTruthy();
    expect(stockAvailable("GIR-HOME-MEN-FAN-M")).toBe(before - 1);
  });

  it("replays the same order for the same idempotency key", () => {
    const user = getDemoUser("customer");
    const key = "bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb";
    const first = createOrder({
      userId: user.id,
      items: [{ sku: "VIL-HOME-MEN-FAN-L", quantity: 1 }],
      customer,
      idempotencyKey: key,
    });
    const second = createOrder({
      userId: user.id,
      items: [{ sku: "VIL-HOME-MEN-FAN-L", quantity: 1 }],
      customer,
      idempotencyKey: key,
    });

    expect(second.replay).toBe(true);
    expect(second.order.id).toBe(first.order.id);
  });

  it("rejects the last item with a 409-style StockConflictError", () => {
    const user = getDemoUser("customer");
    updateVariantStock("VAL-HOME-WOMEN-FAN-S", 1);
    createOrder({
      userId: user.id,
      items: [{ sku: "VAL-HOME-WOMEN-FAN-S", quantity: 1 }],
      customer,
      idempotencyKey: "cccccccc-1111-4111-8111-cccccccccccc",
    });

    expect(() =>
      createOrder({
        userId: user.id,
        items: [{ sku: "VAL-HOME-WOMEN-FAN-S", quantity: 1 }],
        customer,
        idempotencyKey: "dddddddd-1111-4111-8111-dddddddddddd",
      }),
    ).toThrowError(StockConflictError);
  });
});

describe("order lifecycle", () => {
  it("confirms payment, converts reservation to sold stock and logs an event", () => {
    const user = getDemoUser("customer");
    updateVariantStock("RSO-HOME-MEN-FAN-XL", 4);
    const { order } = createOrder({
      userId: user.id,
      items: [{ sku: "RSO-HOME-MEN-FAN-XL", quantity: 2 }],
      customer,
      idempotencyKey: "eeeeeeee-1111-4111-8111-eeeeeeeeeeee",
    });

    const stock = getShowcaseStore().stock.get("RSO-HOME-MEN-FAN-XL");
    expect(stock).toMatchObject({ stock: 4, reserved: 2 });

    const confirmed = confirmOrderPayment(order.id);
    expect(confirmed.status).toBe("confirmed");
    expect(confirmed.events[0]?.stage).toBe("confirmed");
    expect(stock).toMatchObject({ stock: 2, reserved: 0 });
  });

  it("restores reserved stock when a pending order is cancelled", () => {
    const user = getDemoUser("customer");
    updateVariantStock("ATH-HOME-MEN-FAN-M", 3);
    const { order } = createOrder({
      userId: user.id,
      items: [{ sku: "ATH-HOME-MEN-FAN-M", quantity: 1 }],
      customer,
      idempotencyKey: "ffffffff-1111-4111-8111-ffffffffffff",
    });
    expect(stockAvailable("ATH-HOME-MEN-FAN-M")).toBe(2);

    const cancelled = cancelOrder(order.id, user.id, false);
    expect(cancelled.status).toBe("cancelled");
    expect(stockAvailable("ATH-HOME-MEN-FAN-M")).toBe(3);
  });

  it("restores sold stock when a confirmed order is cancelled before packing", () => {
    const user = getDemoUser("customer");
    updateVariantStock("BET-HOME-MEN-FAN-M", 3);
    const { order } = createOrder({
      userId: user.id,
      items: [{ sku: "BET-HOME-MEN-FAN-M", quantity: 1 }],
      customer,
      idempotencyKey: "99999999-1111-4111-8111-999999999999",
    });
    confirmOrderPayment(order.id);
    expect(stockAvailable("BET-HOME-MEN-FAN-M")).toBe(2);

    cancelOrder(order.id, user.id, false);
    expect(stockAvailable("BET-HOME-MEN-FAN-M")).toBe(3);
  });

  it("releases expired reservations automatically", () => {
    const user = getDemoUser("customer");
    updateVariantStock("SEV-HOME-MEN-FAN-L", 2);
    const { order } = createOrder({
      userId: user.id,
      items: [{ sku: "SEV-HOME-MEN-FAN-L", quantity: 1 }],
      customer,
      idempotencyKey: "12121212-1111-4111-8111-121212121212",
    });

    const stored = getShowcaseStore().orders.get(order.id);
    if (!stored) throw new Error("order missing");
    stored.reservationExpiresAt = new Date(Date.now() - 60_000).toISOString();

    expect(releaseExpiredReservations()).toBe(1);
    expect(getShowcaseStore().orders.get(order.id)?.status).toBe("expired");
    expect(stockAvailable("SEV-HOME-MEN-FAN-L")).toBe(2);
  });

  it("moves shipment stages forward and exposes tracking lookup", () => {
    const order = listOrdersForUser(getDemoUser("customer").id).find(
      (candidate) => candidate.status === "in_transit",
    );
    if (!order) throw new Error("seed in-transit order missing");
    const updated = updateShipmentStage(order.id, "delivered", "İzmir, TR", "Delivered to concierge");
    expect(updated.status).toBe("delivered");
    expect(updated.deliveredAt).toBeTruthy();
    expect(getOrderByTracking(updated.trackingCode)?.id).toBe(order.id);
  });

  it("rejects moving shipment stages backwards", () => {
    const order = getOrderByTracking("CL-2026-3307");
    if (!order) throw new Error("seed order missing");
    expect(() => updateShipmentStage(order.id, "confirmed", "İstanbul, TR")).toThrowError(
      InvalidTransitionError,
    );
  });

  it("blocks stock edits below active reservations", () => {
    const user = getDemoUser("customer");
    updateVariantStock("VIL-HOME-WOMEN-FAN-M", 5);
    createOrder({
      userId: user.id,
      items: [{ sku: "VIL-HOME-WOMEN-FAN-M", quantity: 2 }],
      customer,
      idempotencyKey: "34343434-1111-4111-8111-343434343434",
    });

    expect(() => updateVariantStock("VIL-HOME-WOMEN-FAN-M", 1)).toThrowError(CommerceError);
    expect(updateVariantStock("VIL-HOME-WOMEN-FAN-M", 2).available).toBe(0);
  });
});

describe("showcase auth", () => {
  it("authenticates demo users and rejects wrong passwords", () => {
    expect(authenticate("customer@campoliga.demo", "demo1234").role).toBe("customer");
    expect(authenticate("admin@campoliga.demo", "demo1234").role).toBe("admin");
    expect(() => authenticate("admin@campoliga.demo", "wrong")).toThrow();
  });

  it("registers unique customers only", () => {
    const user = createUser({
      email: "new.fan@example.com",
      password: "demo1234",
      fullName: "New Fan",
    });
    expect(user.role).toBe("customer");
    expect(() =>
      createUser({ email: "NEW.FAN@example.com", password: "demo1234", fullName: "Duplicate" }),
    ).toThrowError(EmailTakenError);
  });
});
