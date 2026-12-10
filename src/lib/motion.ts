"use client";

export const MOTION_EASE_OUT = "cubic-bezier(0.32, 0.72, 0, 1)";
export const MOTION_EASE_ROLL = "cubic-bezier(0.33, 1, 0.68, 1)";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function triggerCartBadgeLand(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("campo:cart-land"));
}

type FlyToCartOptions = {
  sourceEl: HTMLElement | null;
  imageSrc: string;
  onLand?: () => void;
};

/**
 * Flies a lightweight thumbnail along a parabolic arc from the product element
 * to the header cart trigger (`[data-cart-trigger]`), then triggers `onLand`.
 */
export function flyToCart({ sourceEl, imageSrc, onLand }: FlyToCartOptions): void {
  if (typeof window === "undefined" || prefersReducedMotion() || !sourceEl) {
    triggerCartBadgeLand();
    onLand?.();
    return;
  }

  const targetEl = document.querySelector<HTMLElement>("[data-cart-trigger]");
  if (!targetEl) {
    triggerCartBadgeLand();
    onLand?.();
    return;
  }

  const startRect = sourceEl.getBoundingClientRect();
  const endRect = targetEl.getBoundingClientRect();

  const startX = startRect.left + startRect.width / 2;
  const startY = startRect.top + startRect.height / 2;
  const endX = endRect.left + endRect.width / 2;
  const endY = endRect.top + endRect.height / 2;

  const dx = endX - startX;
  const dy = endY - startY;
  const distance = Math.hypot(dx, dy);

  // Skip arc if distance is negligible (< 40px on both axes)
  if (Math.abs(dx) < 40 && Math.abs(dy) < 40) {
    triggerCartBadgeLand();
    onLand?.();
    return;
  }

  const size = 56;
  const flyer = document.createElement("div");
  flyer.setAttribute("aria-hidden", "true");
  flyer.style.position = "fixed";
  flyer.style.left = `${startX - size / 2}px`;
  flyer.style.top = `${startY - size / 2}px`;
  flyer.style.width = `${size}px`;
  flyer.style.height = `${size}px`;
  flyer.style.zIndex = "60";
  flyer.style.pointerEvents = "none";
  flyer.style.backgroundColor = "#f5f5f5";
  flyer.style.overflow = "hidden";
  flyer.style.willChange = "transform, opacity, box-shadow";

  const img = document.createElement("img");
  img.src = imageSrc;
  img.alt = "";
  img.style.width = "100%";
  img.style.height = "100%";
  img.style.objectFit = "contain";
  flyer.appendChild(img);
  document.body.appendChild(flyer);

  // Arc lift: 14% of travel distance upward at peak
  const lift = Math.min(120, Math.max(36, distance * 0.14));
  const steps = 12;
  const keyframes: Keyframe[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Ease-out progress for x/y interpolation
    const eased = 1 - Math.pow(1 - t, 2.4);
    const x = dx * eased;
    const y = dy * eased - lift * Math.sin(Math.PI * eased);
    // Scale rises to 1.18 mid-air and shrinks to 0.28 on arrival
    const scale =
      t < 0.45
        ? 1 + 0.18 * Math.sin((t / 0.45) * (Math.PI / 2))
        : 1.18 - 0.9 * ((t - 0.45) / 0.55);
    const shadowAlpha = t < 0.85 ? 0.18 * Math.sin(Math.PI * t) : 0;
    const opacity = t > 0.82 ? 1 - (t - 0.82) / 0.18 : 1;

    keyframes.push({
      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
      boxShadow: `0 ${Math.round(24 * Math.sin(Math.PI * t))}px ${Math.round(32 * Math.sin(Math.PI * t))}px rgba(17, 17, 17, ${shadowAlpha.toFixed(3)})`,
      opacity: Number(opacity.toFixed(3)),
    });
  }

  const animation = flyer.animate(keyframes, {
    duration: 380,
    easing: "linear",
    fill: "forwards",
  });

  animation.onfinish = () => {
    flyer.remove();
    triggerCartBadgeLand();
    onLand?.();
  };

  animation.oncancel = () => {
    flyer.remove();
  };
}
