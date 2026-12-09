export const TRACKING_STAGES = [
  "confirmed",
  "processing",
  "shipped",
  "in_transit",
  "delivered",
] as const;

export type TrackingStage = (typeof TRACKING_STAGES)[number];

export const TRACKING_CODE_PATTERN = /^CL-\d{4}-\d{4}$/;

export const DEMO_TRACKING_CODES = ["CL-2026-4821", "CL-2026-9154"] as const;

export function normalizeTrackingCode(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidTrackingCode(input: string): boolean {
  return TRACKING_CODE_PATTERN.test(normalizeTrackingCode(input));
}

export function formatTrackingCode(year: number, sequence: number): string {
  const normalized = ((Math.trunc(sequence) % 10_000) + 10_000) % 10_000;
  return `CL-${year}-${String(normalized).padStart(4, "0")}`;
}

export function stageIndex(stage: TrackingStage): number {
  return TRACKING_STAGES.indexOf(stage);
}

export function isTrackingStage(value: string): value is TrackingStage {
  return (TRACKING_STAGES as readonly string[]).includes(value);
}

export function nextStage(stage: TrackingStage): TrackingStage | null {
  const index = stageIndex(stage);
  if (index < 0 || index >= TRACKING_STAGES.length - 1) return null;
  return TRACKING_STAGES[index + 1] ?? null;
}

export type OrderLifecycleStatus =
  | "pending_payment"
  | "confirmed"
  | "processing"
  | "shipped"
  | "in_transit"
  | "delivered"
  | "cancelled"
  | "expired"
  | "needs_refund";

/** Maps an order status to the public tracking stage, or null when not trackable. */
export function statusToStage(status: OrderLifecycleStatus): TrackingStage | null {
  switch (status) {
    case "confirmed":
      return "confirmed";
    case "processing":
      return "processing";
    case "shipped":
      return "shipped";
    case "in_transit":
      return "in_transit";
    case "delivered":
      return "delivered";
    default:
      return null;
  }
}

export function canCustomerCancel(status: OrderLifecycleStatus): boolean {
  return status === "pending_payment" || status === "confirmed";
}
