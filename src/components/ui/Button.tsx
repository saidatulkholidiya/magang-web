import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../../utils/cn";

type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "secondary" | "danger";
  ukuran?: "sm" | "md";
};

const variantClass = {
  primary: "bg-brand text-white hover:bg-brand-dark focus-visible:outline-brand",
  secondary:
    "border border-brand bg-white text-brand hover:bg-brand-50 focus-visible:outline-brand dark:border-blue-400 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700",
  danger: "bg-danger text-white hover:bg-danger-dark focus-visible:outline-danger",
};

const ukuranClass = {
  sm: "px-2.5 py-1 text-[0.85rem]",
  md: "px-4 py-2",
};

export function Button({
  variant = "primary",
  ukuran = "md",
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "cursor-pointer rounded-lg border-0 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        variantClass[variant],
        ukuranClass[ukuran],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
