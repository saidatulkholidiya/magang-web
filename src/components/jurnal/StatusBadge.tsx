import type { StatusReview } from "../../api/types";
import { cn } from "../../utils/cn";

const GAYA_STATUS: Record<StatusReview, string> = {
  belum: "bg-amber-100 text-amber-800",
  sudah: "bg-green-100 text-green-800",
};

export default function StatusBadge({ status }: { status: StatusReview }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        GAYA_STATUS[status],
      )}
    >
      {status === "sudah" ? "Sudah direview" : "Belum direview"}
    </span>
  );
}