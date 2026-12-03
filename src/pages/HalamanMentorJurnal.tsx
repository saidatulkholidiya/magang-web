
import { useSearchParams } from "react-router";
import { useJurnalMentor } from "../hooks/useJurnalMentor";
import { DaftarJurnalMentor } from "../components/jurnal/DaftarJurnalMentor";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";

import styles from "./HalamanMentorJurnal.module.css";

export function HalamanMentorJurnal() {
  const [searchParams, setSearchParams] = useSearchParams();

  const halaman = Math.max(
    1,
    Number(searchParams.get("halaman")) || 1
  );

  const filter = searchParams.get("statusReview");
  const statusReview =
    filter === "belum" || filter === "sudah" ? filter : undefined;

  const { hasil, muatUlang } = useJurnalMentor(halaman, statusReview);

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

      {hasil.status === "memuat" && (
        <div className={styles.state}>
          <span className={styles.spinner} />
          <p>Memuat daftar jurnal...</p>
        </div>
      )}

      {hasil.status === "gagal" && (
        <div className={styles.state}>
          <Alert tipe="bahaya">
            {hasil.error.kode === "FORBIDDEN"
              ? "Kamu tidak memiliki akses ke halaman mentor."
              : hasil.error.message}
          </Alert>
          <Button onClick={muatUlang}>Coba lagi</Button>
        </div>
      )}

      {hasil.status === "berhasil" && (
        <>
          <DaftarJurnalMentor
            daftar={hasil.data.daftar}
            onBerhasilReview={muatUlang}
          />

          {hasil.data.meta.totalPages > 0 && (
            <nav
              className={styles.pagination}
              aria-label="Navigasi halaman jurnal"
            >
              <Button
                variant="secondary"
                disabled={halaman <= 1}
                onClick={() => ubahHalaman(halaman - 1)}
              >
                Sebelumnya
              </Button>

              <span>
                Halaman <strong>{hasil.data.meta.page}</strong> dari{" "}
                <strong>{hasil.data.meta.totalPages}</strong>
              </span>

              <Button
                variant="secondary"
                disabled={halaman >= hasil.data.meta.totalPages}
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
