import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

type Tipe = "info" | "sukses" | "bahaya";

const GAYA_TIPE: Record<Tipe, string> = {
  info: "border-brand/30 bg-brand-50 text-brand-dark",
  sukses: "border-success/30 bg-green-50 text-green-800",
  bahaya: "border-danger/30 bg-red-50 text-danger-dark",
};

interface AlertProps {
  tipe?: Tipe;
  className?: string;
  children: ReactNode;
}

export function Alert({
  tipe = "info",
  className,
  children,
}: AlertProps) {
  return (
    <div
      role={tipe === "bahaya" ? "alert" : "status"}
      className={cn(
        "mb-4 rounded-lg border px-4 py-3 text-sm font-medium",
        GAYA_TIPE[tipe],
        className,
      )}
    >
      {children}
    </div>
  );
}