
import {
  keepPreviousData,
  queryOptions,
  skipToken,
  useQuery,
} from "@tanstack/react-query";

import {
  ambilJurnal,
  ambilJurnalSaya,
  ambilSemuaJurnal,
} from "../api/jurnal";

import { kunciJurnal } from "../api/kunci";

// Konfigurasi query jurnal milik peserta
export const jurnalSayaOptions = (halaman: number) =>
  queryOptions({
    queryKey: kunciJurnal.saya(halaman),
    queryFn: ({ signal }) =>
      ambilJurnalSaya({ halaman, signal }),
  });

// Konfigurasi query detail jurnal
export const jurnalDetailOptions = (id: number | null) =>
  queryOptions({
    queryKey: kunciJurnal.detail(id),
    queryFn:
      id === null
        ? skipToken
        : ({ signal }) => ambilJurnal(id, signal),
  });

// Hook jurnal milik peserta
export function useJurnalSaya(halaman: number) {
  return useQuery({
    ...jurnalSayaOptions(halaman),
    placeholderData: keepPreviousData,
  });
}

// Hook detail jurnal
export function useJurnal(id: number | null) {
  return useQuery(jurnalDetailOptions(id));
}

// Hook daftar jurnal mentor
export function useJurnalMentor(filter: {
  halaman: number;
  statusReview?: "belum" | "sudah";
}) {
  return useQuery({
    queryKey: kunciJurnal.mentor(filter),
    queryFn: ({ signal }) =>
      ambilSemuaJurnal({
        halaman: filter.halaman,
        statusReview: filter.statusReview,
        signal,
      }),
    placeholderData: keepPreviousData,
  });
}
