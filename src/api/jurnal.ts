
import { request } from "./client";
import type {
  JurnalBaru,
  JurnalListResponse,
  JurnalResponse,
  ReviewBaru,
} from "./types";
import type { FilterApiJurnal } from "../lib/paramJurnal";

interface OpsiDaftar {
  halaman?: number;
  signal?: AbortSignal;
}

export async function ambilJurnalSaya({ halaman, signal }: OpsiDaftar = {}) {
  // [EKSPERIMEN SOAL 5] Baris ini ditaruh di DALAM fungsi
  await new Promise((selesai) =>
    setTimeout(selesai, halaman === 1 ? 4000 : 300),
  );

  const body = await request<JurnalListResponse>("GET", "/me/jurnal", {
    query: { page: halaman, limit: 5 },
    signal,
  });

  return { daftar: body.data, meta: body.meta };
}

export async function buatJurnal(data: JurnalBaru) {
  const body = await request<JurnalResponse>("POST", "/jurnal", {
    body: data,
  });

  return body.data;
}

export async function hapusJurnal(id: number): Promise<void> {
  await request<undefined>("DELETE", `/jurnal/${id}`);
}

export async function ambilJurnal(id: number, signal?: AbortSignal) {
  const body = await request<JurnalResponse>("GET", `/jurnal/${id}`, {
    signal,
  });

  return body.data;
}

// Mengambil semua jurnal untuk halaman mentor
export async function ambilSemuaJurnal(
  filter: FilterApiJurnal,
  signal?: AbortSignal,
) {
  const query: Record<string, string | number> = {};

  for (const [kunci, nilai] of Object.entries(filter)) {
    if (nilai !== undefined) {
      query[kunci] = nilai;
    }
  }

  const body = await request<JurnalListResponse>("GET", "/jurnal", {
    query,
    signal,
  });

  return { daftar: body.data, meta: body.meta };
}

// Memberikan atau mengubah review jurnal
export async function reviewJurnal(id: number, data: ReviewBaru) {
  const body = await request<JurnalResponse>("PATCH", `/jurnal/${id}/review`, {
    body: data,
  });

  return body.data;
}
