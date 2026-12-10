
import {
  keepPreviousData,
  queryOptions,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  ambilJurnal,
  ambilJurnalSaya,
  ambilSemuaJurnal,
  buatJurnal,
  reviewJurnal,
} from "../api/jurnal";

import { kunciJurnal } from "../api/kunci";
import type { JurnalBaru, ReviewBaru } from "../api/types";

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

// Konfigurasi query jurnal mentor
export const jurnalMentorOptions = (filter: {
  halaman: number;
  statusReview?: "belum" | "sudah";
}) =>
  queryOptions({
    queryKey: kunciJurnal.mentor(filter),
    queryFn: ({ signal }) =>
      ambilSemuaJurnal({
        halaman: filter.halaman,
        statusReview: filter.statusReview,
        signal,
      }),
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
    ...jurnalMentorOptions(filter),
    placeholderData: keepPreviousData,
  });
}

// Hook membuat jurnal dengan invalidasi daftar milik peserta
export function useBuatJurnal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: JurnalBaru) => buatJurnal(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: kunciJurnal.sayaSemua,
      });
    },
  });
}

// Parameter mutation review jurnal
export type ParamReview = {
  id: number;
} & (
  | { statusReview: "sudah"; catatan: string }
  | { statusReview: "belum"; catatan?: string }
);

// Hook review jurnal
export function useReviewJurnal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...body }: ParamReview) =>
      reviewJurnal(id, body),

    onSuccess: async (_data, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: kunciJurnal.mentorSemua,
        }),
        queryClient.invalidateQueries({
          queryKey: kunciJurnal.detail(id),
        }),
      ]);
    },
  });
}

// Hook optimistic update untuk review detail jurnal
export function useReviewDetailOptimistis(id: number) {
  const queryClient = useQueryClient();
  const opsi = jurnalDetailOptions(id);

  return useMutation({
    mutationFn: (body: ReviewBaru) =>
      reviewJurnal(id, body),

    // Eksperimen: memberi jeda 3 detik agar perubahan optimistis
    // terlihat sebelum request PATCH dikirim.
    // mutationFn: async (body: ReviewBaru) => {
    //   await new Promise((resolve) => setTimeout(resolve, 3000));
    //   return reviewJurnal(id, body);
    // },

    onMutate: async (body) => {
      // 1. Batalkan query yang sedang berjalan
      await queryClient.cancelQueries({
        queryKey: opsi.queryKey,
      });

      // 2. Simpan data sebelumnya untuk rollback
      const sebelumnya = queryClient.getQueryData(opsi.queryKey);

      // 3. Perbarui cache secara optimistis
      queryClient.setQueryData(opsi.queryKey, (lama) =>
        lama
          ? { ...lama, statusReview: body.statusReview }
          : lama,
      );

      return { sebelumnya };
    },

    // 4. Jika gagal, kembalikan cache sebelumnya
    onError: (_error, _body, konteks) => {
      if (konteks) {
        queryClient.setQueryData(
          opsi.queryKey,
          konteks.sebelumnya,
        );
      }
    },

    // 5. Sinkronkan kembali dengan server
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: opsi.queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: kunciJurnal.mentorSemua,
        }),
      ]);
    },
  });
}
