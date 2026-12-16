import { http, HttpResponse } from "msw";
import type { Jurnal, PaginationMeta } from "../api/types";

export const API =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

// Factory untuk membuat data jurnal pengujian.
export function buatJurnal(
  perubahan: Partial<Jurnal> = {},
): Jurnal {
  return {
    id: 1,
    pesertaId: 1,
    kegiatan: "Belajar Vitest",
    hambatan: null,
    linkCommit: null,
    statusReview: "belum",
    catatanMentor: null,
    createdAt: "2026-12-16T08:00:00.000Z",
    lampiran: [],
    ...perubahan,
  };
}

// Factory untuk metadata pagination.
export function buatMeta(
  perubahan: Partial<PaginationMeta> = {},
): PaginationMeta {
  return {
    page: 1,
    limit: 10,
    total: 1,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
    ...perubahan,
  };
}

// Membuat respons daftar jurnal yang berhasil.
export function balasDaftar(
  daftar: Jurnal[] = [buatJurnal()],
  meta: PaginationMeta = buatMeta(),
) {
  return HttpResponse.json({
    sukses: true,
    pesan: "Berhasil",
    data: daftar,
    meta,
  });
}

// Membuat respons error API.
export function balasError(
  status = 500,
  pesan = "Terjadi kesalahan pada server.",
) {
  return HttpResponse.json(
    {
      sukses: false,
      error: {
        kode: "INTERNAL_ERROR",
        pesan,
      },
      requestId: "request-test-001",
    },
    { status },
  );
}

// Handler default untuk endpoint API.
// Handler default untuk endpoint API.
export const handlers = [
  http.get(`${API}/jurnal`, () => {
    return balasDaftar();
  }),

  http.get(`${API}/me/jurnal`, () => {
    return balasDaftar();
  }),
];
