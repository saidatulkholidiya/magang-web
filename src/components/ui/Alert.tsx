
import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

type Tipe = "info" | "sukses" | "bahaya";

const GAYA_TIPE: Record<Tipe, string> = {
  info: "border-brand/30 bg-brand-50 text-brand-dark dark:border-blue-400/30 dark:bg-brand/20 dark:text-blue-200",
  sukses:
    "border-success/30 bg-green-50 text-green-800 dark:border-green-400/30 dark:bg-green-900/30 dark:text-green-200",
  bahaya:
    "border-danger/30 bg-red-50 text-danger-dark dark:border-red-400/30 dark:bg-red-900/30 dark:text-red-200",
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
