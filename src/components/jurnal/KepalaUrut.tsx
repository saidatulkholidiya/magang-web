
import type { Arah, SortJurnal } from "../../lib/paramJurnal";

interface KepalaUrutProps {
  kolom: SortJurnal;
  sort: SortJurnal;
  arah: Arah;
  onUrutkan: (kolom: SortJurnal) => void;
  children: string;
}

export function KepalaUrut({
  kolom,
  sort,
  arah,
  onUrutkan,
  children,
}: KepalaUrutProps) {
  const aktif = sort === kolom;

  return (
    <th
      scope="col"
      aria-sort={
        aktif
          ? arah === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      className="px-3 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-200"
    >
      <button
        type="button"
        onClick={() => onUrutkan(kolom)}
        className="inline-flex flex-wrap items-center gap-1.5 text-left hover:text-brand focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:hover:text-blue-400"
        aria-label={`Urutkan berdasarkan ${children}`}
      >
        <span>{children}</span>
        <span
          aria-hidden="true"
          className="text-[10px] font-bold text-brand dark:text-blue-400"
        >
          {aktif ? (arah === "asc" ? "ASC" : "DESC") : "SORT"}
        </span>
      </button>
    </th>
  );
}
