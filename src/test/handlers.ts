
import { http, HttpResponse } from "msw";
import type { Jurnal, PaginationMeta, Peserta } from "../api/types";

export const API =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

export function buatPeserta(perubahan: Partial<Peserta> = {}): Peserta {
  return {
    id: 1,
    nama: "Peserta Tes",
    sekolah: "SMK Contoh",
    email: "peserta@contoh.id",
    fase: 1,
    status: "aktif",
    role: "peserta",
    createdAt: "2026-12-17T08:00:00.000Z",
    ...perubahan,
  };
}

export function buatJurnal(perubahan: Partial<Jurnal> = {}): Jurnal {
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

export function balasSukses<T>(data: T, pesan = "Berhasil") {
  return {
    sukses: true,
    pesan,
    data,
  };
}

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

// Tetap mendukung pemanggilan lama balasError(status, pesan).
// Pemanggilan baru bisa memakai balasError(status, kode, pesan).
export function balasError(
  status = 500,
  kodeAtauPesan?: string,
  pesan?: string,
) {
  const kode =
    pesan !== undefined
      ? (kodeAtauPesan ?? "INTERNAL_ERROR")
      : status === 401
        ? "UNAUTHORIZED"
        : status === 422
          ? "VALIDATION_ERROR"
          : status === 429
            ? "RATE_LIMITED"
            : "INTERNAL_ERROR";

  const isiPesan =
    pesan ?? kodeAtauPesan ?? "Terjadi kesalahan pada server.";

  return HttpResponse.json(
    {
      sukses: false,
      error: {
        kode,
        pesan: isiPesan,
      },
      requestId: "request-test-001",
    },
    { status },
  );
}

export const handlers = [
  http.get(`${API}/jurnal`, () => balasDaftar()),
  http.get(`${API}/me/jurnal`, () => balasDaftar()),

  // Default: sesi tidak tersedia.
  http.post(`${API}/auth/refresh`, () =>
    balasError(401, "UNAUTHORIZED", "Sesi tidak valid."),
  ),

  // Profil peserta untuk proses pemulihan sesi.
  http.get(`${API}/me`, () =>
    HttpResponse.json(balasSukses(buatPeserta())),
  ),
];
