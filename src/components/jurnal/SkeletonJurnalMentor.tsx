
import { BarisSkeleton } from "../ui/BarisSkeleton";
import { KartuSkeleton } from "../ui/KartuSkeleton";

export function SkeletonJurnalMentor() {
  return (
    <div aria-hidden="true">
      {/* Skeleton tabel untuk desktop */}
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white md:block">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <tbody>
            <BarisSkeleton kolom={5} baris={5} />
          </tbody>
        </table>
      </div>

      {/* Skeleton kartu untuk mobile */}
      <div className="md:hidden">
        <KartuSkeleton jumlah={5} />
      </div>
    </div>
  );
}
