
import { Link, useNavigate } from "react-router";
import { FormJurnal } from "../components/jurnal/FormJurnal";
import styles from "./HalamanJurnal.module.css";

export function HalamanJurnalBaru() {
  const navigate = useNavigate();

  return (
    <section className={styles.halaman}>
      <Link to="/jurnal" className={styles.tombolKembali}>
        ← Kembali ke daftar jurnal
      </Link>

      <header className={styles.headerForm}>
        <p className={styles.eyebrow}>JURNAL MAGANG</p>
        <h2 className={styles.judul}>Tulis Jurnal Baru</h2>
        <p className={styles.deskripsi}>
          Ceritakan kegiatan, pengalaman, dan hal yang kamu
          pelajari hari ini.
        </p>
      </header>

      <div className={styles.kartuForm}>
        <FormJurnal onSelesai={() => navigate("/jurnal")} />
      </div>
    </section>
  );
}
