import type { Category, Kit, Size, Version } from "@/lib/catalog/types";
import type { OrderLifecycleStatus, TrackingStage } from "@/lib/business/tracking";

export type Role = "customer" | "admin";

export type User = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  createdAt: string;
};

export type CustomerDetails = {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  district: string;
  addressLine: string;
  postalCode?: string;
  notes?: string;
};

export type CartLine = {
  sku: string;
  quantity: number;
};

export type CartItem = {
  sku: string;
  productSlug: string;
  clubSlug: string;
  kit: Kit;
  category: Category;
  version: Version;
  size: Size;
  nameAr: string;
  nameTr: string;
  image: string;
  priceKurus: number;
  quantity: number;
  maxStock: number;
};

export type OrderItem = {
  sku: string;
  clubSlug: string;
  nameAr: string;
  nameTr: string;
  image: string;
  category: Category;
  version: Version;
  size: Size;
  unitPriceKurus: number;
  quantity: number;
};

export type ShipmentEvent = {
  stage: TrackingStage;
  location: string;
  note?: string;
  occurredAt: string;
};

export type Order = {
  id: string;
  orderNumber: number;
  userId: string;
  email: string;
  status: OrderLifecycleStatus;
  subtotalKurus: number;
  shippingKurus: number;
  totalKurus: number;
  trackingCode: string;
  idempotencyKey: string;
  reservationExpiresAt: string | null;
  stripeSessionId: string | null;
  stripePaymentIntent: string | null;
  customer: CustomerDetails;
  items: OrderItem[];
  events: ShipmentEvent[];
  placedAt: string;
  confirmedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
};

export type CreateOrderInput = {
  userId: string;
  items: CartLine[];
  customer: CustomerDetails;
  idempotencyKey: string;
};

export type CreateOrderResult = {
  order: Order;
  replay: boolean;
};

export type PaymentProviderMode = "mock" | "stripe";

export type CheckoutUrls = {
  baseUrl: string;
  locale: "ar" | "tr";
};
