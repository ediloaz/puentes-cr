import type { ButtonHTMLAttributes } from "react";
import { cx } from "./cx";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "sm";

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary shadow-soft hover:bg-primary-hover",
  secondary:
    "bg-surface text-primary ring-1 ring-line-strong ring-inset hover:bg-primary-soft",
  ghost: "text-primary hover:bg-primary-soft",
};

const SIZES: Record<ButtonSize, string> = {
  md: "h-control px-5 text-base [&_svg]:size-5",
  sm: "h-control-sm px-4 text-sm [&_svg]:size-4",
};

/** Button look, also usable on links (`<a className={buttonClasses()}>`). */
export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}) {
  return cx(
    "inline-flex items-center justify-center gap-2 rounded-pill font-semibold whitespace-nowrap select-none",
    "transition-[background-color,color,transform] duration-(--motion-fast) ease-out-soft active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonStyleOptions {}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  );
}
