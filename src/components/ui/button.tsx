import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "onImage"
  | "dark"
  | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[color,background-color,border-color,transform,opacity] duration-150 ease-out active:scale-[0.96] active:opacity-80 motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-40";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-white hover:bg-charcoal",
  secondary: "bg-stage text-ink hover:bg-hairline-soft",
  outline: "border border-line bg-canvas text-ink hover:border-ink",
  ghost: "bg-transparent text-ink hover:bg-stage",
  onImage: "bg-canvas text-ink hover:bg-stage",
  dark: "bg-ink text-white hover:bg-charcoal",
  danger: "bg-sale text-white hover:opacity-90",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-10 px-4 text-xs",
  md: "h-12 px-6 text-sm",
  lg: "h-12 px-7 text-[15px]",
};

export function buttonStyles(options?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}): string {
  return cn(
    base,
    variants[options?.variant ?? "primary"],
    sizes[options?.size ?? "md"],
    options?.className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonStyles({ variant, size, className })} {...props} />
  );
}
