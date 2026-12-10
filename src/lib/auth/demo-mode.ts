/**
 * Demo Quick Login is opt-in only: unset, "false", or any other value is treated
 * as disabled. This keeps demo credentials and one-click sessions out of
 * production deployments that never explicitly enable showcase mode.
 */
export function isDemoModeEnabled(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE?.trim().toLowerCase() === "true";
}
