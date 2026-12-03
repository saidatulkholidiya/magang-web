
import { useCallback, useEffect, useState } from "react";
import { ambilSemuaJurnal } from "../api/jurnal";
import { keApiError } from "../api/errors";
import type { ApiError } from "../api/errors";
import type { StatusPermintaan } from "./status";

type HasilJurnalMentor = Awaited<ReturnType<typeof ambilSemuaJurnal>>;

type Selesai =
  | { kunci: string; status: "berhasil"; data: HasilJurnalMentor }
  | { kunci: string; status: "gagal"; error: ApiError };

export function useJurnalMentor(
  halaman: number,
  statusReview?: "belum" | "sudah",
) {
  const [versi, setVersi] = useState(0);
  const [selesai, setSelesai] = useState<Selesai | null>(null);

  const kunci = `${halaman}:${statusReview ?? "semua"}:${versi}`;

  useEffect(() => {
    const pengendali = new AbortController();

    ambilSemuaJurnal({
      halaman,
      statusReview,
      signal: pengendali.signal,
    })
      .then((data) => setSelesai({ kunci, status: "berhasil", data }))
      .catch((err: unknown) => {
        if (pengendali.signal.aborted) return;
        setSelesai({ kunci, status: "gagal", error: keApiError(err) });
      });

    return () => pengendali.abort();
  }, [halaman, statusReview, kunci]);

  const hasil: StatusPermintaan<HasilJurnalMentor> =
    selesai !== null && selesai.kunci === kunci
      ? selesai
      : { status: "memuat" };

  const muatUlang = useCallback(() => setVersi((v) => v + 1), []);

  return { hasil, muatUlang };
}
