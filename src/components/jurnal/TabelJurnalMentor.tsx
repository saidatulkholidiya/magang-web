
import { Link } from "react-router";

import type { Jurnal } from "../../api/types";
import type { Arah, SortJurnal } from "../../lib/paramJurnal";
import { formatTanggal } from "../../utils/format";
import StatusBadge from "./StatusBadge";
import { FormReview } from "./FormReview";
import { KepalaUrut } from "./KepalaUrut";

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
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-5 text-center text-sm text-slate-600">
        Belum ada jurnal yang tersedia.
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-slate-200 bg-white">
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

        <thead className="bg-slate-50">
          <tr className="border-b border-slate-200">
            <KepalaUrut
              kolom="createdAt"
              sort={sort}
              arah={arah}
              onUrutkan={onUrutkan}
            >
              Tanggal
            </KepalaUrut>

            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-slate-700"
            >
              Peserta
            </th>

            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-slate-700"
            >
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

            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-slate-700"
            >
              Review
            </th>
          </tr>
        </thead>

        <tbody>
          {daftar.map((jurnal) => (
            <tr
              key={jurnal.id}
              className="border-b border-slate-100 align-top last:border-b-0"
            >
              <td className="break-words px-3 py-3 text-slate-600">
                {formatTanggal(jurnal.createdAt)}
              </td>

              <td className="break-words px-3 py-3 text-slate-600">
                #{jurnal.pesertaId}
              </td>

              <td className="break-words px-3 py-3">
                <p className="whitespace-pre-wrap leading-relaxed text-slate-700">
                  {jurnal.kegiatan}
                </p>

                {jurnal.catatanMentor && (
                  <div className="mt-2 border-l-2 border-slate-200 pl-2 text-slate-600">
                    <strong>Catatan mentor sebelumnya:</strong>
                    <p className="mt-1 whitespace-pre-wrap">
                      {jurnal.catatanMentor}
                    </p>
                  </div>
                )}

                <Link
                  to={`/jurnal/${jurnal.id}`}
                  className="mt-2 inline-block font-medium text-brand hover:underline"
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
  );
}
