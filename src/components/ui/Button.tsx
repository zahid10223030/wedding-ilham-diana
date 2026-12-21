import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
  compact?: boolean;
}

const variants: Record<Variant, string> = {
  primary: "bg-amber text-night hover:bg-amber-soft font-medium",
  secondary: "border border-amber/60 text-amber hover:bg-amber/10",
  ghost: "border border-wood text-cream hover:border-amber/60 hover:text-amber",
  danger: "border border-danger/60 text-danger hover:bg-danger/10",
};

export function Button({ variant = "primary", className = "", children, disabled, compact = false, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber disabled:cursor-not-allowed disabled:opacity-50 ${compact ? "min-h-[38px] px-3 text-xs" : "min-h-[46px] px-5"} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
