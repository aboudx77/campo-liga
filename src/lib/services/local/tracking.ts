import { normalizeTrackingCode } from "@/lib/business/tracking";
import type { TrackingStage } from "@/lib/business/tracking";
import { getOrderByTracking } from "@/lib/services/local/store";

export type TrackedOrderItem = {
  sku: string;
  clubSlug: string;
  nameAr: string;
  nameTr: string;
  image: string;
  size: string;
  category: string;
  version: string;
  quantity: number;
};

export type TrackedOrderEvent = {
  stage: TrackingStage;
  location: string;
  note: string | null;
  occurredAt: string;
};

export type TrackedOrder = {
  trackingCode: string;
  orderNumber: number;
  status: string;
  placedAt: string;
  confirmedAt: string | null;
  deliveredAt: string | null;
  estimatedDelivery: string;
  currentLocation: string | null;
  lastUpdate: string;
  destinationCity: string;
  items: TrackedOrderItem[];
  events: TrackedOrderEvent[];
};

export function getTrackedOrder(rawCode: string): TrackedOrder | null {
  const order = getOrderByTracking(normalizeTrackingCode(rawCode));
  if (!order) return null;

  const confirmedAt = order.confirmedAt ? new Date(order.confirmedAt) : new Date(order.placedAt);
  const estimated = new Date(confirmedAt);
  estimated.setDate(estimated.getDate() + 4);
  const lastEvent = order.events[order.events.length - 1];

  return {
    trackingCode: order.trackingCode,
    orderNumber: order.orderNumber,
    status: order.status,
    placedAt: order.placedAt,
    confirmedAt: order.confirmedAt,
    deliveredAt: order.deliveredAt,
    estimatedDelivery: order.deliveredAt ?? estimated.toISOString(),
    currentLocation: lastEvent?.location ?? null,
    lastUpdate: lastEvent?.occurredAt ?? order.placedAt,
    destinationCity: order.customer.city,
    items: order.items.map((item) => ({
      sku: item.sku,
      clubSlug: item.clubSlug,
      nameAr: item.nameAr,
      nameTr: item.nameTr,
      image: item.image,
      size: item.size,
      category: item.category,
      version: item.version,
      quantity: item.quantity,
    })),
    events: order.events.map((event) => ({
      stage: event.stage,
      location: event.location,
      note: event.note ?? null,
      occurredAt: event.occurredAt,
    })),
  };
}
