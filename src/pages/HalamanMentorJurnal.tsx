
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { adalahKode, keApiError } from "../api/errors";
import { TabelJurnalMentor } from "../components/jurnal/TabelJurnalMentor";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import {
  jurnalMentorOptions,
  useJurnalMentor,
} from "../hooks/jurnal";
import {
  bacaParamJurnal,
  keFilterApi,
  ubahParam,
  type SortJurnal,
} from "../lib/paramJurnal";

import styles from "./HalamanMentorJurnal.module.css";

export function HalamanMentorJurnal() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  // Membaca seluruh parameter dari URL
  const param = bacaParamJurnal(searchParams);
  const filterApi = keFilterApi(param);
const {
  page,
  limit,
  sortBy,
  order,
  statusReview,
  from,
  to,
} = filterApi;

  // Mengambil jurnal sesuai filter URL
  const query = useJurnalMentor(filterApi);

  // Prefetch halaman berikutnya
  const adaBerikutnya =
    !query.isPlaceholderData && query.data?.meta.hasNext;

  useEffect(() => {
  if (adaBerikutnya) {
    void queryClient.prefetchQuery(
      jurnalMentorOptions({
        page: page + 1,
        limit,
        sortBy,
        order,
        statusReview,
        from,
        to,
      }),
    );
  }
}, [
  adaBerikutnya,
  page,
  limit,
  sortBy,
  order,
  statusReview,
  from,
  to,
  queryClient,
]);

  // Mengubah filter dan kembali ke halaman pertama
  function ubahFilter(
    perubahan: {
      status?: "belum" | "sudah";
      dari?: string;
      sampai?: string;
    },
  ) {
    setSearchParams(
      ubahParam(searchParams, perubahan, true),
      { replace: true },
    );
  }

  // Mengubah halaman
  function ubahHalaman(nomor: number) {
    setSearchParams(
      ubahParam(searchParams, { halaman: nomor }),
    );
  }

  // Mengubah kolom dan arah pengurutan
  function ubahUrutan(kolom: SortJurnal) {
    const arah =
      param.sort === kolom && param.arah === "desc"
        ? "asc"
        : "desc";

    setSearchParams(
      ubahParam(
        searchParams,
        { sort: kolom, arah },
        true,
      ),
      { replace: true },
    );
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
            value={param.status ?? "semua"}
            onChange={(event) =>
              ubahFilter({
                status:
                  event.target.value === "belum" ||
                  event.target.value === "sudah"
                    ? event.target.value
                    : undefined,
              })
            }
          >
            <option value="semua">Semua jurnal</option>
            <option value="belum">Belum direview</option>
            <option value="sudah">Sudah direview</option>
          </select>
        </label>

        <label htmlFor="filter-dari">
          Dari tanggal
          <input
            id="filter-dari"
            type="date"
            value={param.dari ?? ""}
            max={param.sampai}
            onChange={(event) =>
              ubahFilter({ dari: event.target.value || undefined })
            }
          />
        </label>

        <label htmlFor="filter-sampai">
          Sampai tanggal
          <input
            id="filter-sampai"
            type="date"
            value={param.sampai ?? ""}
            min={param.dari}
            onChange={(event) =>
              ubahFilter({ sampai: event.target.value || undefined })
            }
          />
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

          <div
  className={
    query.isPlaceholderData
      ? "opacity-50 transition-opacity duration-200"
      : "opacity-100 transition-opacity duration-200"
  }
>
  <TabelJurnalMentor
    daftar={query.data.daftar}
    sort={param.sort}
    arah={param.arah}
    onUrutkan={ubahUrutan}
  />
</div>

          {query.data.meta.totalPages > 0 && (
            <nav
              className={styles.pagination}
              aria-label="Navigasi halaman jurnal"
            >
              <Button
                variant="secondary"
                disabled={
                  param.halaman <= 1 ||
                  query.isPlaceholderData
                }
                onClick={() => ubahHalaman(param.halaman - 1)}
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
                onClick={() => ubahHalaman(param.halaman + 1)}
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
