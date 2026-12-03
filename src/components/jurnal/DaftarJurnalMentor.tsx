
import { Link } from "react-router";
import type { Jurnal } from "../../api/types";
import { formatTanggal } from "../../utils/format";
import { FormReview } from "./FormReview";
import styles from "../../pages/HalamanMentorJurnal.module.css";

interface DaftarJurnalMentorProps {
  daftar: readonly Jurnal[];
  onBerhasilReview: () => void;
}

export function DaftarJurnalMentor({
  daftar,
  onBerhasilReview,
}: DaftarJurnalMentorProps) {
  if (daftar.length === 0) {
    return (
      <div className={styles.state}>
        <p>Belum ada jurnal yang tersedia.</p>
      </div>
    );
  }

  return (
    <div className={styles.daftar}>
      {daftar.map((jurnal) => (
        <article className={styles.card} key={jurnal.id}>
          <div className={styles.cardHeader}>
            <span className={styles.tanggal}>
              {formatTanggal(jurnal.createdAt)}
            </span>

            <span
              className={`${styles.badge} ${
                jurnal.statusReview === "sudah"
                  ? styles.badgeSudah
                  : styles.badgeBelum
              }`}
            >
              {jurnal.statusReview === "sudah"
                ? "Sudah direview"
                : "Belum direview"}
            </span>
          </div>

          <h3 className={styles.judul}>{jurnal.kegiatan}</h3>

          <p>
            <strong>Peserta:</strong> #{jurnal.pesertaId}
          </p>

          {jurnal.catatanMentor && (
            <div className={styles.catatan}>
              <strong>Catatan mentor sebelumnya</strong>
              <p>{jurnal.catatanMentor}</p>
            </div>
          )}

          <div className={styles.review}>
            <div style={{ marginBottom: "1rem" }}>
              <Link
                to={`/jurnal/${jurnal.id}`}
                style={{
                  color: "#087e75",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Lihat detail jurnal
              </Link>
            </div>

            <FormReview
              jurnalId={jurnal.id}
              statusSaatIni={jurnal.statusReview}
              onBerhasil={onBerhasilReview}
            />
          </div>
        </article>
      ))}
    </div>
  );
}
