
import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../api/errors";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      //staleTime: 0,
      //staleTime: Infinity,

      // Konfigurasi utama: retry custom
      retry: (jumlahGagal, error) => {
        // Kesalahan klien (4xx) tidak perlu diulang.
        if (
          error instanceof ApiError &&
          error.status >= 400 &&
          error.status < 500
        ) {
          return false;
        }

        // Jaringan putus atau 5xx: maksimal 2 kali retry.
        return jumlahGagal < 2;
      },

      // Eksperimen Soal 6: Retry bawaan TanStack Query
      // Digunakan untuk membuktikan bahwa retry bawaan
      // tetap mengulang request meskipun responsnya 404.
      //
      // retry: 3,
    },
  },
});
