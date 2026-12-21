import type { ReactNode } from "react";

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "error" | "success" }) {
  const style = {
    info: "border-amber/40 bg-amber/10 text-amber",
    error: "border-danger/50 bg-danger/10 text-danger",
    success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  }[tone];
  return <div className={`rounded-xl border px-4 py-3 text-xs leading-5 ${style}`}>{children}</div>;
}
