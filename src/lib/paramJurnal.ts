
import { bacaAngkaPositif } from "../utils/url";
import type { StatusReview } from "../api/types";

export const SORT_JURNAL = ["createdAt", "statusReview"] as const;
export const ARAH = ["asc", "desc"] as const;
export const STATUS_FILTER = ["belum", "sudah"] as const;

export const UKURAN_HALAMAN = 10; //2

export type SortJurnal = (typeof SORT_JURNAL)[number];
export type Arah = (typeof ARAH)[number];
export type StatusFilter = StatusReview;

export type ParamJurnal = {
  halaman: number;
  sort: SortJurnal;
  arah: Arah;
  status?: StatusFilter;
  dari?: string;
  sampai?: string;
};

function anggota<T extends readonly string[]>(
  nilai: string | null,
  pilihan: T,
): nilai is T[number] {
  return nilai !== null && pilihan.includes(nilai);
}

function tanggalValid(teks: string | null): teks is string {
  if (teks === null || !/^\d{4}-\d{2}-\d{2}$/.test(teks)) {
    return false;
  }

  const tanggal = new Date(`${teks}T00:00:00.000Z`);

  return (
    !Number.isNaN(tanggal.getTime()) &&
    tanggal.toISOString().slice(0, 10) === teks
  );
}

export function bacaParamJurnal(
  params: URLSearchParams,
): ParamJurnal {
  const halaman = bacaAngkaPositif(params.get("halaman")) ?? 1;

  const sort = anggota(params.get("sort"), SORT_JURNAL)
    ? params.get("sort") as SortJurnal
    : "createdAt";

  const arah = anggota(params.get("arah"), ARAH)
    ? params.get("arah") as Arah
    : "desc";

  const status = anggota(params.get("status"), STATUS_FILTER)
    ? params.get("status") as StatusFilter
    : undefined;

  const dari = tanggalValid(params.get("dari"))
    ? params.get("dari")!
    : undefined;

  let sampai = tanggalValid(params.get("sampai"))
    ? params.get("sampai")!
    : undefined;

  if (dari && sampai && dari > sampai) {
    sampai = undefined;
  }

  return {
    halaman,
    sort,
    arah,
    status,
    dari,
    sampai,
  };
}

export function ubahParam(
  params: URLSearchParams,
  perubahan: Partial<ParamJurnal>,
  resetHalaman = false,
): URLSearchParams {
  const hasil = new URLSearchParams(params);

  for (const [kunci, nilai] of Object.entries(perubahan)) {
    if (nilai === undefined || nilai === "") {
      hasil.delete(kunci);
    } else {
      hasil.set(kunci, String(nilai));
    }
  }

  if (resetHalaman && !("halaman" in perubahan)) {
    hasil.delete("halaman");
  }

  return hasil;
}

export function keFilterApi(param: ParamJurnal) {
  return {
    page: param.halaman,
    limit: UKURAN_HALAMAN,
    sortBy: param.sort,
    order: param.arah,
    statusReview: param.status,
    from: param.dari,
    to: param.sampai,
  };
}

export type FilterApiJurnal = ReturnType<typeof keFilterApi>;
