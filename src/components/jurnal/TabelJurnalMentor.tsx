
import { Link } from "react-router";

import type { Jurnal } from "../../api/types";
import type { Arah, SortJurnal } from "../../lib/paramJurnal";
import { formatTanggal } from "../../utils/format";
import StatusBadge from "./StatusBadge";
import { FormReview } from "./FormReview";
import { KepalaUrut } from "./KepalaUrut";
import { KeadaanKosong } from "../ui/KeadaanKosong";

interface TabelJurnalMentorProps {
  daftar: readonly Jurnal[];
  sort: SortJurnal;
  arah: Arah;
  onUrutkan: (kolom: SortJurnal) => void;
}

export function TabelJurnalMentor({
  daftar,
  sort,
  arah,
  onUrutkan,
}: TabelJurnalMentorProps) {
  if (daftar.length === 0) {
    return <KeadaanKosong judul="Belum ada jurnal yang tersedia." />;
  }

  return (
    <>
      {/* Tampilan tabel desktop */}
      <div className="hidden w-full overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 md:block">
        <table className="w-full min-w-[760px] table-fixed border-collapse text-xs">
          <caption className="sr-only">
            Daftar jurnal peserta
          </caption>

          <colgroup>
            <col className="w-[13%]" />
            <col className="w-[9%]" />
            <col className="w-[29%]" />
            <col className="w-[15%]" />
            <col className="w-[34%]" />
          </colgroup>

          <thead className="bg-slate-50 dark:bg-slate-700">
            <tr className="border-b border-slate-200 dark:border-slate-600">
              <KepalaUrut
                kolom="createdAt"
                sort={sort}
                arah={arah}
                onUrutkan={onUrutkan}
              >
                Tanggal
              </KepalaUrut>

              <th scope="col" className="px-3 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">
                Peserta
              </th>

              <th scope="col" className="px-3 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">
                Kegiatan
              </th>

              <KepalaUrut
                kolom="statusReview"
                sort={sort}
                arah={arah}
                onUrutkan={onUrutkan}
              >
                Status review
              </KepalaUrut>

              <th scope="col" className="px-3 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">
                Review
              </th>
            </tr>
          </thead>

          <tbody>
            {daftar.map((jurnal) => (
              <tr
                key={jurnal.id}
                className="border-b border-slate-100 align-top last:border-b-0 dark:border-slate-700"
              >
                <td className="break-words px-3 py-3 text-slate-600 dark:text-slate-300">
                  {formatTanggal(jurnal.createdAt)}
                </td>

                <td className="break-words px-3 py-3 text-slate-600 dark:text-slate-300">
                  #{jurnal.pesertaId}
                </td>

                <td className="break-words px-3 py-3">
                  <p className="whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-200">
                    {jurnal.kegiatan}
                  </p>

                  {jurnal.catatanMentor && (
                    <div className="mt-2 border-l-2 border-slate-200 pl-2 text-slate-600 dark:border-slate-600 dark:text-slate-300">
                      <strong>Catatan mentor sebelumnya:</strong>
                      <p className="mt-1 whitespace-pre-wrap">
                        {jurnal.catatanMentor}
                      </p>
                    </div>
                  )}

                  <Link
                    to={`/jurnal/${jurnal.id}`}
                    className="mt-2 inline-block font-medium text-brand hover:underline dark:text-blue-400"
                  >
                    Lihat detail jurnal
                  </Link>
                </td>

                <td className="break-words px-3 py-3">
                  <StatusBadge status={jurnal.statusReview} />
                </td>

                <td className="px-3 py-3">
                  <FormReview jurnal={jurnal} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tampilan kartu mobile */}
      <ul className="space-y-3 md:hidden">
        {daftar.map((jurnal) => (
          <li
            key={jurnal.id}
            className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Jurnal #{jurnal.id}
              </p>
              <StatusBadge status={jurnal.statusReview} />
            </div>

            <dl className="mt-3 space-y-1 text-sm text-slate-600 dark:text-slate-300">
              <div>
                <dt className="inline font-medium">Tanggal: </dt>
                <dd className="inline">
                  {formatTanggal(jurnal.createdAt)}
                </dd>
              </div>

              <div>
                <dt className="inline font-medium">Peserta: </dt>
                <dd className="inline">#{jurnal.pesertaId}</dd>
              </div>
            </dl>

            <div className="mt-3">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Kegiatan
              </h3>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {jurnal.kegiatan}
              </p>
            </div>

            {jurnal.catatanMentor && (
              <div className="mt-3 border-l-2 border-slate-200 pl-3 text-sm text-slate-600 dark:border-slate-600 dark:text-slate-300">
                <strong>Catatan mentor sebelumnya:</strong>
                <p className="mt-1 whitespace-pre-wrap break-words">
                  {jurnal.catatanMentor}
                </p>
              </div>
            )}

            <Link
              to={`/jurnal/${jurnal.id}`}
              className="mt-3 inline-block text-sm font-medium text-brand hover:underline dark:text-blue-400"
            >
              Lihat detail jurnal
            </Link>

            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-700">
              <h3 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Review jurnal
              </h3>
              <FormReview jurnal={jurnal} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
