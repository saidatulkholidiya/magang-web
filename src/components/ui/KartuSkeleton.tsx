
interface KartuSkeletonProps {
  jumlah?: number;
}

export function KartuSkeleton({ jumlah = 3 }: KartuSkeletonProps) {
  return (
    <ul aria-hidden="true" className="space-y-3">
      {Array.from({ length: jumlah }, (_, i) => (
        <li
          key={i}
          className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
        >
          <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />

          <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />

          <div className="mt-3 h-5 w-24 animate-pulse rounded-full bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />
        </li>
      ))}
    </ul>
  );
}
