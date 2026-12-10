
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { adalahKode, keApiError } from "../api/errors";
import { DaftarJurnalMentor } from "../components/jurnal/DaftarJurnalMentor";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import {
  jurnalMentorOptions,
  useJurnalMentor,
} from "../hooks/jurnal";

import styles from "./HalamanMentorJurnal.module.css";

export function HalamanMentorJurnal() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const halaman = Math.max(
    1,
    Number(searchParams.get("halaman")) || 1,
  );

  const filter = searchParams.get("statusReview");
  const statusReview =
    filter === "belum" || filter === "sudah" ? filter : undefined;

  const query = useJurnalMentor({ halaman, statusReview });

  // Prefetch halaman berikutnya setelah data halaman saat ini selesai dimuat
  const adaBerikutnya =
    !query.isPlaceholderData && query.data?.meta.hasNext;

  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(
        jurnalMentorOptions({
          halaman: halaman + 1,
          statusReview,
        }),
      );
    }
  }, [adaBerikutnya, halaman, statusReview, queryClient]);

  function ubahFilter(value: string) {
    const params = new URLSearchParams(searchParams);

    params.set("halaman", "1");

    if (value === "belum" || value === "sudah") {
      params.set("statusReview", value);
    } else {
      params.delete("statusReview");
    }

    setSearchParams(params);
  }

  function ubahHalaman(nomor: number) {
    const params = new URLSearchParams(searchParams);
    params.set("halaman", String(nomor));
    setSearchParams(params);
  }

  return (
    <section className={styles.halamanMentor}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>RUANG KERJA MENTOR</span>
        <h2>Panel Mentor</h2>
        <p>
          Pantau jurnal peserta dan berikan review untuk membantu
          perkembangan kegiatan magang mereka.
        </p>
      </header>

      <div className={styles.filterPanel}>
        <div>
          <h3>Daftar Jurnal Peserta</h3>
          <p>Kelola dan periksa jurnal yang dikirim peserta.</p>
        </div>

        <label htmlFor="filter-review">
          Filter status
          <select
            id="filter-review"
            value={statusReview ?? "semua"}
            onChange={(event) => ubahFilter(event.target.value)}
          >
            <option value="semua">Semua jurnal</option>
            <option value="belum">Belum direview</option>
            <option value="sudah">Sudah direview</option>
          </select>
        </label>
      </div>

      {query.status === "pending" && (
        <div className={styles.state}>
          {query.fetchStatus === "paused" ? (
            <p role="status">Menunggu koneksi...</p>
          ) : (
            <>
              <span className={styles.spinner} />
              <p role="status">Memuat daftar jurnal...</p>
            </>
          )}
        </div>
      )}

      {query.status === "error" && (
        <div className={styles.state}>
          <Alert tipe="bahaya">
            {adalahKode(query.error, "FORBIDDEN")
              ? "Kamu tidak memiliki akses ke halaman mentor."
              : keApiError(query.error).message}
          </Alert>
          <Button onClick={() => void query.refetch()}>
            Coba lagi
          </Button>
        </div>
      )}

      {query.status === "success" && (
        <>
          {query.fetchStatus === "paused" && (
            <p role="status">Menunggu koneksi...</p>
          )}

          {query.isFetching && query.fetchStatus !== "paused" && (
            <p role="status">Memperbarui...</p>
          )}

          <DaftarJurnalMentor daftar={query.data.daftar} />

          {query.data.meta.totalPages > 0 && (
            <nav
              className={styles.pagination}
              aria-label="Navigasi halaman jurnal"
            >
              <Button
                variant="secondary"
                disabled={halaman <= 1 || query.isPlaceholderData}
                onClick={() => ubahHalaman(halaman - 1)}
              >
                Sebelumnya
              </Button>

              <span>
                Halaman <strong>{query.data.meta.page}</strong> dari{" "}
                <strong>{query.data.meta.totalPages}</strong>
              </span>

              <Button
                variant="secondary"
                disabled={
                  !query.data.meta.hasNext ||
                  query.isPlaceholderData
                }
                onClick={() => ubahHalaman(halaman + 1)}
              >
                Berikutnya
              </Button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
