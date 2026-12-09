
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { keApiError } from "../../api/errors";
import { useBuatJurnal } from "../../hooks/jurnal";
import { skemaFormJurnal } from "../../schema/jurnal";
import type { FormJurnal as NilaiFormJurnal } from "../../schema/jurnal";
import { cx } from "../../utils/cx";
import { terapkanErrorServer } from "../../utils/errorForm";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import styles from "./FormJurnal.module.css";

const KOLOM = ["kegiatan", "hambatan", "linkCommit"] as const;

// Form menghasilkan string. API menolak null, jadi kolom opsional kosong DIHILANGKAN (undefined)
function keJurnalBaru(nilai: NilaiFormJurnal) {
  return {
    kegiatan: nilai.kegiatan,
    hambatan: nilai.hambatan === "" ? undefined : nilai.hambatan,
    linkCommit: nilai.linkCommit === "" ? undefined : nilai.linkCommit,
  };
}

interface FormJurnalProps {
  onSelesai?: () => void;
}

export function FormJurnal({ onSelesai }: FormJurnalProps) {
  const buat = useBuatJurnal();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NilaiFormJurnal>({
    resolver: zodResolver(skemaFormJurnal),
    defaultValues: { kegiatan: "", hambatan: "", linkCommit: "" },
  });

  // handleSubmit: validasi dulu. Fungsi di dalamnya hanya jalan jika valid
  const kirim = handleSubmit(async (nilai) => {
    try {
      // Callback per pemanggilan (urusan layar): tidak berjalan bila form sudah dilepas
      await buat.mutateAsync(keJurnalBaru(nilai), { onSuccess: () => onSelesai?.() });
      reset(); // kosongkan form setelah sukses
    } catch (err) {
      terapkanErrorServer(keApiError(err), setError, KOLOM);
    }
  });

  return (
    <form onSubmit={kirim} noValidate className={styles.form}>
      {errors.root?.server && <Alert tipe="bahaya">{errors.root.server.message}</Alert>}

      <div className={styles.kolom}>
        <label htmlFor="kegiatan" className={styles.label}>Kegiatan hari ini</label>
        <textarea
          id="kegiatan"
          className={cx(styles.input, errors.kegiatan && styles.inputError)}
          aria-invalid={errors.kegiatan ? true : undefined}
          aria-describedby={errors.kegiatan ? "kegiatan-error" : undefined}
          {...register("kegiatan")}
        />
        {errors.kegiatan && (
          <p id="kegiatan-error" role="alert" className={styles.error}>{errors.kegiatan.message}</p>
        )}
      </div>

      <div className={styles.kolom}>
        <label htmlFor="hambatan" className={styles.label}>Hambatan (opsional)</label>
        <textarea
          id="hambatan"
          className={cx(styles.input, errors.hambatan && styles.inputError)}
          aria-invalid={errors.hambatan ? true : undefined}
          aria-describedby={errors.hambatan ? "hambatan-error" : undefined}
          {...register("hambatan")}
        />
        {errors.hambatan && (
          <p id="hambatan-error" role="alert" className={styles.error}>{errors.hambatan.message}</p>
        )}
      </div>

      <div className={styles.kolom}>
        <label htmlFor="linkCommit" className={styles.label}>Link commit (opsional)</label>
        <input
          id="linkCommit"
          className={cx(styles.input, errors.linkCommit && styles.inputError)}
          aria-invalid={errors.linkCommit ? true : undefined}
          aria-describedby={errors.linkCommit ? "linkCommit-error" : undefined}
          {...register("linkCommit")}
        />
        {errors.linkCommit && (
          <p id="linkCommit-error" role="alert" className={styles.error}>{errors.linkCommit.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Menyimpan..." : "Simpan Jurnal"}
      </Button>
    </form>
  );
}
