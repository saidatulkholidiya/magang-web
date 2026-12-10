
import { Link, useSearchParams } from "react-router";
import { JurnalSaya } from "../components/jurnal/JurnalSaya";
import { bacaAngkaPositif } from "../utils/url";
import styles from "./HalamanJurnal.module.css";

export function HalamanJurnal() {
  const [params, setParams] = useSearchParams();

  const halaman = bacaAngkaPositif(params.get("halaman")) ?? 1;

  function gantiHalaman(baru: number) {
    setParams({ halaman: String(baru) });
  }

  return (
    <section className={styles.halaman}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>JURNAL MAGANG</p>
        <h2 className={styles.judul}>Jurnal Saya</h2>
        <p className={styles.deskripsi}>
          Catat perjalanan, kegiatan, dan pengalaman belajarmu
          selama menjalani program magang.
        </p>
      </header>

      <div className={styles.kartuBuat}>
        <div className={styles.ikon}>✎</div>

        <div className={styles.kontenKartu}>
          <h3>Bagaimana kegiatan magangmu hari ini?</h3>
          <p>
            Jangan lupa dokumentasikan kegiatan dan hal baru
            yang kamu pelajari melalui jurnal harian.
          </p>

          <Link to="/jurnal/baru" className={styles.tombolBuat}>
            <span>+</span> Tulis Jurnal Baru
          </Link>
        </div>
      </div>

      <div className={styles.daftar}>
        <h3 className={styles.judulDaftar}>Riwayat Jurnal</h3>
        <p className={styles.subjudulDaftar}>
          Lihat kembali jurnal kegiatan magangmu.
        </p>

        <JurnalSaya
          halaman={halaman}
          onGantiHalaman={gantiHalaman}
        />
      </div>
    </section>
  );
}
