import { randomBytes, randomInt, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { PRODUCTS, getProduct, getVariant } from "@/lib/catalog/products";
import type { ProductVariant } from "@/lib/catalog/types";
import { formatTrackingCode, statusToStage, type TrackingStage } from "@/lib/business/tracking";
import { getOrderTotals } from "@/lib/business/shipping";
import {
  AuthenticationError,
  CommerceError,
  EmailTakenError,
  ForbiddenError,
  InvalidTransitionError,
  NotFoundError,
  StockConflictError,
  ValidationError,
} from "@/lib/services/errors";
import type {
  CartLine,
  CreateOrderInput,
  CreateOrderResult,
  CustomerDetails,
  Order,
  OrderItem,
  Role,
  ShipmentEvent,
  User,
} from "@/lib/services/types";

export const RESERVATION_MINUTES = 30;

type StoredStock = {
  stock: number;
  reserved: number;
};

type StoredUser = User & {
  passwordHash: string;
};

export type StockSnapshot = {
  sku: string;
  productSlug: string;
  clubSlug: string;
  category: ProductVariant["category"];
  version: ProductVariant["version"];
  size: ProductVariant["size"];
  priceKurus: number;
  stock: number;
  reserved: number;
  available: number;
};

type ShowcaseStore = {
  users: Map<string, StoredUser>;
  userIdByEmail: Map<string, string>;
  orders: Map<string, Order>;
  orderIdByIdempotency: Map<string, string>;
  addresses: Map<string, CustomerDetails>;
  stock: Map<string, StoredStock>;
  orderSeq: number;
};

const globalStore = globalThis as typeof globalThis & {
  __campoLigaShowcaseStore?: ShowcaseStore;
};

function clone<T>(value: T): T {
  return structuredClone(value);
}

/**
 * Salted scrypt password hashing for the local showcase adapter. The salt is
 * 16 random bytes (hex) and the derived key is 64 bytes, stored as
 * `salt:hash`. Sign-in compares with timingSafeEqual to avoid leaking the
 * matched-prefix length.
 */
function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(plain, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(plain: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;

  let expected: Buffer;
  let actual: Buffer;
  try {
    expected = Buffer.from(hash, "hex");
    actual = scryptSync(plain, salt, 64);
  } catch {
    return false;
  }
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

function idempotencyScopeKey(userId: string, idempotencyKey: string): string {
  return `${userId}:${idempotencyKey}`;
}

function toPublicUser(user: StoredUser): User {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function seedOrderItem(sku: string, quantity: number): OrderItem {
  const variant = getVariant(sku);
  if (!variant) throw new Error(`Seed SKU missing: ${sku}`);
  const product = getProduct(variant.productSlug);
  if (!product) throw new Error(`Seed product missing: ${variant.productSlug}`);

  return {
    sku,
    clubSlug: product.clubSlug,
    nameAr: product.name.ar,
    nameTr: product.name.tr,
    image: product.image,
    category: variant.category,
    version: variant.version,
    size: variant.size,
    unitPriceKurus: variant.priceKurus,
    quantity,
  };
}

function seedCustomer(overrides: Partial<CustomerDetails> = {}): CustomerDetails {
  return {
    fullName: "Yusuf Demir",
    phone: "+90 532 000 0001",
    email: "customer@campoliga.demo",
    city: "İstanbul",
    district: "Kadıköy",
    addressLine: "Caferağa Mah. Moda Cad. No: 42 D:7",
    postalCode: "34710",
    ...overrides,
  };
}

function event(stage: TrackingStage, occurredAt: string, location: string, note?: string): ShipmentEvent {
  return { stage, occurredAt, location, note };
}

function buildSeedStore(): ShowcaseStore {
  const customer: StoredUser = {
    id: "usr_customer",
    email: "customer@campoliga.demo",
    fullName: "Yusuf Demir",
    role: "customer",
    passwordHash: hashPassword("demo1234"),
    createdAt: "2026-11-18T10:00:00.000Z",
  };

  const admin: StoredUser = {
    id: "usr_admin",
    email: "admin@campoliga.demo",
    fullName: "Selin Aydın",
    role: "admin",
    passwordHash: hashPassword("demo1234"),
    createdAt: "2026-11-01T08:30:00.000Z",
  };

  const elif: StoredUser = {
    id: "usr_elif",
    email: "elif.kaya@example.com",
    fullName: "Elif Kaya",
    role: "customer",
    passwordHash: hashPassword("demo1234"),
    createdAt: "2026-11-24T12:00:00.000Z",
  };

  const users = new Map<string, StoredUser>([
    [customer.id, customer],
    [admin.id, admin],
    [elif.id, elif],
  ]);

  const usersByEmail = new Map<string, string>(
    [...users.values()].map((user) => [user.email.toLowerCase(), user.id]),
  );

  const stock = new Map<string, StoredStock>(
    PRODUCTS.flatMap((product) =>
      product.variants.map((variant) => [
        variant.sku,
        { stock: variant.stock, reserved: 0 },
      ]),
    ),
  );

  const items1 = [seedOrderItem("RMA-HOME-MEN-FAN-M", 1), seedOrderItem("FCB-HOME-MEN-PLAYER-L", 1)];
  const items2 = [seedOrderItem("BET-HOME-WOMEN-FAN-S", 1)];
  const items3 = [seedOrderItem("FCB-HOME-KIDS-FAN-8-9Y", 1), seedOrderItem("SEV-HOME-MEN-FAN-XL", 1)];

  const totals1 = getOrderTotals(items1.map((item) => ({ priceKurus: item.unitPriceKurus, quantity: item.quantity })));
  const totals2 = getOrderTotals(items2.map((item) => ({ priceKurus: item.unitPriceKurus, quantity: item.quantity })));
  const totals3 = getOrderTotals(items3.map((item) => ({ priceKurus: item.unitPriceKurus, quantity: item.quantity })));

  const orders = new Map<string, Order>();

  const order1: Order = {
    id: "ord_demo_1",
    orderNumber: 10001,
    userId: customer.id,
    email: customer.email,
    status: "in_transit",
    subtotalKurus: totals1.subtotalKurus,
    shippingKurus: totals1.shippingKurus,
    totalKurus: totals1.totalKurus,
    trackingCode: "CL-2026-4821",
    idempotencyKey: "11111111-1111-4111-8111-111111111111",
    reservationExpiresAt: null,
    stripeSessionId: "cs_test_demo_4821",
    stripePaymentIntent: "pi_test_demo_4821",
    customer: seedCustomer(),
    items: items1,
    events: [
      event("confirmed", "2026-12-02T09:20:00.000Z", "İstanbul, TR", "Payment confirmed · order accepted"),
      event("processing", "2026-12-02T16:40:00.000Z", "İstanbul, TR", "Kits picked and quality checked"),
      event("shipped", "2026-12-03T10:05:00.000Z", "İstanbul, TR", "Handed to the local carrier"),
      event("in_transit", "2026-12-04T08:40:00.000Z", "Ankara, TR", "Arrived at the Ankara sorting hub"),
    ],
    placedAt: "2026-12-02T09:15:00.000Z",
    confirmedAt: "2026-12-02T09:20:00.000Z",
    deliveredAt: null,
    cancelledAt: null,
  };

  const order2: Order = {
    id: "ord_demo_2",
    orderNumber: 10002,
    userId: customer.id,
    email: customer.email,
    status: "delivered",
    subtotalKurus: totals2.subtotalKurus,
    shippingKurus: totals2.shippingKurus,
    totalKurus: totals2.totalKurus,
    trackingCode: "CL-2026-9154",
    idempotencyKey: "22222222-2222-4222-8222-222222222222",
    reservationExpiresAt: null,
    stripeSessionId: "cs_test_demo_9154",
    stripePaymentIntent: "pi_test_demo_9154",
    customer: seedCustomer(),
    items: items2,
    events: [
      event("confirmed", "2026-12-04T11:10:00.000Z", "İstanbul, TR", "Payment confirmed · order accepted"),
      event("processing", "2026-12-04T18:25:00.000Z", "İstanbul, TR", "Kits picked and quality checked"),
      event("shipped", "2026-12-05T09:30:00.000Z", "İstanbul, TR", "Handed to the local carrier"),
      event("in_transit", "2026-12-06T07:55:00.000Z", "İstanbul, TR", "Out for delivery"),
      event("delivered", "2026-12-07T13:40:00.000Z", "İstanbul, TR", "Delivered · signed by Y. Demir"),
    ],
    placedAt: "2026-12-04T11:05:00.000Z",
    confirmedAt: "2026-12-04T11:10:00.000Z",
    deliveredAt: "2026-12-07T13:40:00.000Z",
    cancelledAt: null,
  };

  const order3: Order = {
    id: "ord_demo_3",
    orderNumber: 10003,
    userId: elif.id,
    email: elif.email,
    status: "processing",
    subtotalKurus: totals3.subtotalKurus,
    shippingKurus: totals3.shippingKurus,
    totalKurus: totals3.totalKurus,
    trackingCode: "CL-2026-3307",
    idempotencyKey: "33333333-3333-4333-8333-333333333333",
    reservationExpiresAt: null,
    stripeSessionId: "cs_test_demo_3307",
    stripePaymentIntent: "pi_test_demo_3307",
    customer: seedCustomer({
      fullName: "Elif Kaya",
      email: elif.email,
      phone: "+90 533 000 0003",
      city: "İzmir",
      district: "Karşıyaka",
      addressLine: "Bostanlı Mah. 1794 Sok. No: 12 D:3",
      postalCode: "35590",
    }),
    items: items3,
    events: [
      event("confirmed", "2026-12-08T12:05:00.000Z", "İstanbul, TR", "Payment confirmed · order accepted"),
      event("processing", "2026-12-09T09:15:00.000Z", "İstanbul, TR", "Kits picked and quality checked"),
    ],
    placedAt: "2026-12-08T12:00:00.000Z",
    confirmedAt: "2026-12-08T12:05:00.000Z",
    deliveredAt: null,
    cancelledAt: null,
  };

  for (const order of [order1, order2, order3]) {
    orders.set(order.id, order);
  }

  return {
    users,
    userIdByEmail: usersByEmail,
    orders,
    orderIdByIdempotency: new Map(
      [...orders.values()].map((order) => [
        idempotencyScopeKey(order.userId, order.idempotencyKey),
        order.id,
      ]),
    ),
    addresses: new Map(),
    stock,
    orderSeq: 10004,
  };
}

export function getShowcaseStore(): ShowcaseStore {
  if (!globalStore.__campoLigaShowcaseStore) {
    globalStore.__campoLigaShowcaseStore = buildSeedStore();
  }
  return globalStore.__campoLigaShowcaseStore;
}

/** Test-only: rebuild the in-memory store from seeds. */
export function resetShowcaseStore(): void {
  globalStore.__campoLigaShowcaseStore = buildSeedStore();
}

function nowIso(): string {
  return new Date().toISOString();
}

function releaseExpiredReservationsInternal(store: ShowcaseStore): number {
  const now = Date.now();
  let released = 0;

  for (const order of store.orders.values()) {
    if (order.status !== "pending_payment" || !order.reservationExpiresAt) continue;
    if (new Date(order.reservationExpiresAt).getTime() > now) continue;

    if (order.stripePaymentIntent) {
      order.status = "needs_refund";
      continue;
    }

    for (const item of order.items) {
      const row = store.stock.get(item.sku);
      if (row) row.reserved = Math.max(0, row.reserved - item.quantity);
    }

    order.status = "expired";
    released += 1;
  }

  return released;
}

export function releaseExpiredReservations(): number {
  return releaseExpiredReservationsInternal(getShowcaseStore());
}

function nextTrackingCode(store: ShowcaseStore): string {
  const year = new Date().getFullYear();
  const existing = new Set([...store.orders.values()].map((order) => order.trackingCode));

  for (let attempt = 0; attempt < 64; attempt += 1) {
    const candidate = formatTrackingCode(year, randomInt(1000, 10_000));
    if (!existing.has(candidate)) return candidate;
  }
  throw new CommerceError("TRACKING_EXHAUSTED", "Unable to allocate a tracking code.");
}

function sanitizeCustomer(customer: CustomerDetails): CustomerDetails {
  const required: Array<keyof CustomerDetails> = ["fullName", "phone", "city", "district", "addressLine"];
  for (const field of required) {
    if (!customer[field] || !String(customer[field]).trim()) {
      throw new ValidationError(`Missing customer field: ${field}`);
    }
  }
  return {
    ...customer,
    fullName: customer.fullName.trim(),
    phone: customer.phone.trim(),
    email: customer.email.trim(),
    city: customer.city.trim(),
    district: customer.district.trim(),
    addressLine: customer.addressLine.trim(),
    postalCode: customer.postalCode?.trim() || undefined,
    notes: customer.notes?.trim() || undefined,
  };
}

function mergeLines(items: CartLine[]): CartLine[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError("Cart is empty.");
  }

  const merged = new Map<string, number>();
  for (const item of items) {
    if (!item || typeof item.sku !== "string" || !item.sku.trim()) {
      throw new ValidationError("Invalid cart line.");
    }
    const quantity = Math.trunc(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new ValidationError("Quantity must be between 1 and 10.");
    }
    merged.set(item.sku, (merged.get(item.sku) ?? 0) + quantity);
  }

  return [...merged.entries()].map(([sku, quantity]) => ({ sku, quantity }));
}

export function getStockSnapshot(): StockSnapshot[] {
  const store = getShowcaseStore();
  releaseExpiredReservationsInternal(store);

  return PRODUCTS.flatMap((product) =>
    product.variants.map((variant) => {
      const row = store.stock.get(variant.sku) ?? { stock: 0, reserved: 0 };
      return {
        sku: variant.sku,
        productSlug: product.slug,
        clubSlug: product.clubSlug,
        category: variant.category,
        version: variant.version,
        size: variant.size,
        priceKurus: variant.priceKurus,
        stock: row.stock,
        reserved: row.reserved,
        available: Math.max(0, row.stock - row.reserved),
      };
    }),
  );
}

export function getAvailableStock(sku: string): number {
  const store = getShowcaseStore();
  releaseExpiredReservationsInternal(store);
  const row = store.stock.get(sku);
  return row ? Math.max(0, row.stock - row.reserved) : 0;
}

export function createOrder(input: CreateOrderInput): CreateOrderResult {
  const store = getShowcaseStore();
  releaseExpiredReservationsInternal(store);

  const user = store.users.get(input.userId);
  if (!user) throw new AuthenticationError("Sign in to place an order.");

  if (!input.idempotencyKey || input.idempotencyKey.length < 8) {
    throw new ValidationError("A valid idempotency key is required.");
  }

  const scopeKey = idempotencyScopeKey(user.id, input.idempotencyKey);
  const existingId = store.orderIdByIdempotency.get(scopeKey);
  if (existingId) {
    const existing = store.orders.get(existingId);
    if (existing) {
      if (existing.userId !== user.id) throw new ForbiddenError();
      return { order: clone(existing), replay: true };
    }
  }

  const lines = mergeLines(input.items);
  const customer = sanitizeCustomer(input.customer);

  const priced = lines.map((line) => {
    const variant = getVariant(line.sku);
    if (!variant) throw new NotFoundError(`Unknown SKU ${line.sku}`);
    const row = store.stock.get(line.sku);
    if (!row) throw new NotFoundError(`Missing stock row ${line.sku}`);
    const available = Math.max(0, row.stock - row.reserved);
    if (available < line.quantity) {
      throw new StockConflictError(line.sku, available);
    }
    return { line, variant, row };
  });

  const totals = getOrderTotals(
    priced.map(({ variant, line }) => ({
      priceKurus: variant.priceKurus,
      quantity: line.quantity,
    })),
  );

  const now = new Date();
  const order: Order = {
    id: randomUUID(),
    orderNumber: store.orderSeq,
    userId: user.id,
    email: customer.email || user.email,
    status: "pending_payment",
    subtotalKurus: totals.subtotalKurus,
    shippingKurus: totals.shippingKurus,
    totalKurus: totals.totalKurus,
    trackingCode: nextTrackingCode(store),
    idempotencyKey: input.idempotencyKey,
    reservationExpiresAt: new Date(
      now.getTime() + RESERVATION_MINUTES * 60 * 1000,
    ).toISOString(),
    stripeSessionId: null,
    stripePaymentIntent: null,
    customer,
    items: priced.map(({ line, variant }) => {
      const product = getProduct(variant.productSlug);
      if (!product) throw new NotFoundError(`Missing product ${variant.productSlug}`);
      return {
        sku: variant.sku,
        clubSlug: product.clubSlug,
        nameAr: product.name.ar,
        nameTr: product.name.tr,
        image: product.image,
        category: variant.category,
        version: variant.version,
        size: variant.size,
        unitPriceKurus: variant.priceKurus,
        quantity: line.quantity,
      };
    }),
    events: [],
    placedAt: now.toISOString(),
    confirmedAt: null,
    deliveredAt: null,
    cancelledAt: null,
  };

  store.orderSeq += 1;
  store.orders.set(order.id, order);
  store.orderIdByIdempotency.set(scopeKey, order.id);

  for (const { line, row } of priced) {
    row.reserved += line.quantity;
  }

  return { order: clone(order), replay: false };
}

const PAID_OR_LATER_STATUSES = new Set<Order["status"]>([
  "confirmed",
  "processing",
  "shipped",
  "in_transit",
  "delivered",
]);

export type PaymentMeta = {
  stripeSessionId?: string | null;
  stripePaymentIntent?: string | null;
};

export function confirmOrderPayment(orderId: string, paymentMeta?: PaymentMeta): Order {
  const store = getShowcaseStore();
  const order = store.orders.get(orderId);
  if (!order) throw new NotFoundError("Order not found.");

  if (paymentMeta?.stripeSessionId !== undefined) {
    order.stripeSessionId = paymentMeta.stripeSessionId;
  }
  if (paymentMeta?.stripePaymentIntent !== undefined) {
    order.stripePaymentIntent = paymentMeta.stripePaymentIntent;
  }

  if (PAID_OR_LATER_STATUSES.has(order.status)) {
    return clone(order);
  }

  // A late webhook can arrive after the reservation sweep expired the order.
  // The customer was charged, so mark it for refund without touching stock.
  if (order.status === "expired" && paymentMeta?.stripePaymentIntent) {
    order.status = "needs_refund";
    return clone(order);
  }

  if (order.status !== "pending_payment") {
    return clone(order);
  }

  if (order.reservationExpiresAt && new Date(order.reservationExpiresAt).getTime() < Date.now()) {
    order.status = "needs_refund";
    return clone(order);
  }

  for (const item of order.items) {
    const row = store.stock.get(item.sku);
    if (!row || row.reserved < item.quantity || row.stock < item.quantity) {
      throw new StockConflictError(item.sku, row ? Math.max(0, row.stock - row.reserved) : 0);
    }
    row.reserved -= item.quantity;
    row.stock -= item.quantity;
  }

  order.status = "confirmed";
  order.confirmedAt = nowIso();
  order.stripePaymentIntent = order.stripePaymentIntent ?? `mock_pi_${order.id.slice(0, 8)}`;
  order.events.push(
    event("confirmed", order.confirmedAt, "İstanbul, TR", "Payment confirmed · order accepted"),
  );

  return clone(order);
}

/**
 * Roll back a reservation when Stripe Checkout creation itself fails. The order
 * never reached Stripe, so it is expired and its idempotency key is released.
 */
export function releaseFailedCheckout(orderId: string): void {
  const store = getShowcaseStore();
  const order = store.orders.get(orderId);
  if (!order) return;
  if (order.status !== "pending_payment" || order.stripeSessionId) return;

  for (const item of order.items) {
    const row = store.stock.get(item.sku);
    if (row) row.reserved = Math.max(0, row.reserved - item.quantity);
  }

  store.orderIdByIdempotency.delete(idempotencyScopeKey(order.userId, order.idempotencyKey));
  order.status = "expired";
}

export function cancelOrder(orderId: string, actorId: string, isAdmin: boolean): Order {
  const store = getShowcaseStore();
  const order = store.orders.get(orderId);
  if (!order) throw new NotFoundError("Order not found.");
  if (!isAdmin && order.userId !== actorId) throw new ForbiddenError();

  if (order.status !== "pending_payment" && order.status !== "confirmed") {
    throw new InvalidTransitionError("Order can no longer be cancelled.");
  }

  if (order.status === "pending_payment") {
    for (const item of order.items) {
      const row = store.stock.get(item.sku);
      if (row) row.reserved = Math.max(0, row.reserved - item.quantity);
    }
  } else {
    for (const item of order.items) {
      const row = store.stock.get(item.sku);
      if (row) row.stock += item.quantity;
    }
  }

  order.status = "cancelled";
  order.cancelledAt = nowIso();
  return clone(order);
}

/** Persist the Stripe Checkout session on a pending order. */
export function attachStripeSession(
  orderId: string,
  sessionId: string,
  expiresAt?: string,
): Order {
  const store = getShowcaseStore();
  const order = store.orders.get(orderId);
  if (!order) throw new NotFoundError("Order not found.");
  order.stripeSessionId = sessionId;
  if (expiresAt) order.reservationExpiresAt = expiresAt;
  return clone(order);
}

/** Release a pending reservation when Stripe reports the session expired. */
export function expireOrder(orderId: string): Order {
  const store = getShowcaseStore();
  const order = store.orders.get(orderId);
  if (!order) throw new NotFoundError("Order not found.");
  if (order.status !== "pending_payment") return clone(order);

  for (const item of order.items) {
    const row = store.stock.get(item.sku);
    if (row) row.reserved = Math.max(0, row.reserved - item.quantity);
  }
  order.status = "expired";
  order.reservationExpiresAt = order.reservationExpiresAt ?? nowIso();
  return clone(order);
}

export function getOrderById(orderId: string): Order | null {
  const store = getShowcaseStore();
  releaseExpiredReservationsInternal(store);
  const order = store.orders.get(orderId);
  return order ? clone(order) : null;
}

export function getOrderByTracking(trackingCode: string): Order | null {
  const store = getShowcaseStore();
  releaseExpiredReservationsInternal(store);
  const normalized = trackingCode.trim().toUpperCase();
  for (const order of store.orders.values()) {
    if (order.trackingCode.toUpperCase() === normalized) return clone(order);
  }
  return null;
}

export function listOrdersForUser(userId: string): Order[] {
  const store = getShowcaseStore();
  releaseExpiredReservationsInternal(store);
  return [...store.orders.values()]
    .filter((order) => order.userId === userId)
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt))
    .map((order) => clone(order));
}

export function listAllOrders(): Order[] {
  const store = getShowcaseStore();
  releaseExpiredReservationsInternal(store);
  return [...store.orders.values()]
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt))
    .map((order) => clone(order));
}

export function saveCustomerAddress(userId: string, customer: CustomerDetails): CustomerDetails {
  const store = getShowcaseStore();
  if (!store.users.has(userId)) throw new NotFoundError("User not found.");
  const sanitized = sanitizeCustomer(customer);
  store.addresses.set(userId, sanitized);
  return clone(sanitized);
}

export function getCustomerAddress(userId: string): CustomerDetails | null {
  const store = getShowcaseStore();
  const address = store.addresses.get(userId);
  return address ? clone(address) : null;
}

export function updateShipmentStage(
  orderId: string,
  stage: TrackingStage,
  location: string,
  note?: string,
): Order {
  const store = getShowcaseStore();
  const order = store.orders.get(orderId);
  if (!order) throw new NotFoundError("Order not found.");
  if (!location.trim()) throw new ValidationError("Location is required.");

  const current = statusToStage(order.status);
  if (!current) {
    throw new InvalidTransitionError("Order has no active shipment to update.");
  }

  const orderIndex = ["confirmed", "processing", "shipped", "in_transit", "delivered"].indexOf(current);
  const nextIndex = ["confirmed", "processing", "shipped", "in_transit", "delivered"].indexOf(stage);
  if (nextIndex <= orderIndex) {
    throw new InvalidTransitionError("Shipment stages can only move forward.");
  }

  order.status = stage;
  if (stage === "delivered") order.deliveredAt = nowIso();
  order.events.push({
    stage,
    location: location.trim(),
    note: note?.trim() || undefined,
    occurredAt: nowIso(),
  });

  return clone(order);
}

export function updateVariantStock(sku: string, stockQty: number): StockSnapshot {
  const store = getShowcaseStore();
  const row = store.stock.get(sku);
  if (!row) throw new NotFoundError(`Unknown SKU ${sku}`);
  if (!Number.isInteger(stockQty) || stockQty < 0) {
    throw new ValidationError("Stock must be a non-negative integer.");
  }
  if (stockQty < row.reserved) {
    throw new CommerceError(
      "STOCK_BELOW_RESERVED",
      `Stock cannot go below ${row.reserved} active reservations.`,
    );
  }
  row.stock = stockQty;

  const variant = getVariant(sku);
  const product = variant ? getProduct(variant.productSlug) : undefined;
  if (!variant || !product) throw new NotFoundError(`Unknown SKU ${sku}`);

  return {
    sku,
    productSlug: product.slug,
    clubSlug: product.clubSlug,
    category: variant.category,
    version: variant.version,
    size: variant.size,
    priceKurus: variant.priceKurus,
    stock: row.stock,
    reserved: row.reserved,
    available: Math.max(0, row.stock - row.reserved),
  };
}

export function findUserById(userId: string): User | null {
  const store = getShowcaseStore();
  const user = store.users.get(userId);
  return user ? clone(toPublicUser(user)) : null;
}

export function findUserByEmail(email: string): User | null {
  const store = getShowcaseStore();
  const id = store.userIdByEmail.get(email.trim().toLowerCase());
  return id ? findUserById(id) : null;
}

export function authenticate(email: string, password: string): User {
  const store = getShowcaseStore();
  const id = store.userIdByEmail.get(email.trim().toLowerCase());
  const user = id ? store.users.get(id) : undefined;
  if (!user || !verifyPassword(password, user.passwordHash)) throw new AuthenticationError();
  return clone(toPublicUser(user));
}

export function createUser(input: {
  email: string;
  password: string;
  fullName: string;
  role?: Role;
}): User {
  const store = getShowcaseStore();
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ValidationError("Enter a valid email address.");
  }
  if (input.password.length < 6) {
    throw new ValidationError("Password must be at least 6 characters.");
  }
  if (!fullName) {
    throw new ValidationError("Full name is required.");
  }
  if (store.userIdByEmail.has(email)) throw new EmailTakenError();

  const user: StoredUser = {
    id: randomUUID(),
    email,
    fullName,
    role: input.role ?? "customer",
    passwordHash: hashPassword(input.password),
    createdAt: nowIso(),
  };

  store.users.set(user.id, user);
  store.userIdByEmail.set(email, user.id);
  return clone(toPublicUser(user));
}

export function getDemoUser(role: Role): User {
  const email = role === "admin" ? "admin@campoliga.demo" : "customer@campoliga.demo";
  const user = findUserByEmail(email);
  if (!user) throw new NotFoundError("Demo user not found.");
  return user;
}
