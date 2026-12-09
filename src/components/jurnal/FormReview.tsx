
import { useState } from "react";
import type { ChangeEventHandler } from "react";

import { adalahKode, keApiError } from "../../api/errors";
import type { ApiError } from "../../api/errors";
import { pesanUntukPengguna } from "../../api/pesan";
import type { Jurnal } from "../../api/types";
import { useReviewJurnal } from "../../hooks/jurnal";
import type { ParamReview } from "../../hooks/jurnal";
import { Button } from "../ui/Button";

interface FormReviewProps {
  jurnal: Jurnal;
}

// Mengambil pesan 422 untuk satu kolom
function pesanUntukKolom(
  error: ApiError,
  kolom: string,
): string | undefined {
  return error.detail?.find((d) => d.field === kolom)?.pesan;
}

export function FormReview({ jurnal }: FormReviewProps) {
  const review = useReviewJurnal();

  const [catatan, setCatatan] = useState("");
  const [pesanKolom, setPesanKolom] = useState<string | null>(null);
  const [pesanUmum, setPesanUmum] = useState<string | null>(null);

  const idKolom = `catatan-${jurnal.id}`;

  const ubah: ChangeEventHandler<HTMLTextAreaElement> = (e) => {
    setCatatan(e.target.value);
    setPesanKolom(null);
  };

  async function kirim(param: ParamReview) {
    setPesanKolom(null);
    setPesanUmum(null);

    try {
      await review.mutateAsync(param);
      setCatatan("");
    } catch (err) {
      const error = keApiError(err);
      const dariServer = pesanUntukKolom(error, "catatan");

      if (dariServer !== undefined) {
        setPesanKolom(dariServer);
      } else if (adalahKode(error, "FORBIDDEN")) {
        setPesanUmum("Kamu tidak berhak mereview jurnal ini.");
      } else {
        setPesanUmum(pesanUntukPengguna(error));
      }
    }
  }

  function tandaiSudah() {
    if (catatan.trim().length < 5) {
      setPesanKolom("Catatan minimal 5 karakter.");
      return;
    }

    void kirim({
      id: jurnal.id,
      statusReview: "sudah",
      catatan: catatan.trim(),
    });
  }

  // Percobaan Soal 5: bypass validasi frontend untuk menguji respons 422.
  // Sudah diuji dan dikembalikan ke validasi normal.
  /*
  function tandaiSudah() {
    void kirim({
      id: jurnal.id,
      statusReview: "sudah",
      catatan: catatan.trim(),
    });
  }
  */

  function kembalikan() {
    void kirim({
      id: jurnal.id,
      statusReview: "belum",
    });
  }

  if (jurnal.statusReview === "sudah") {
    return (
      <div>
        {pesanUmum && <p role="alert">{pesanUmum}</p>}

        <Button
          ukuran="sm"
          variant="secondary"
          disabled={review.isPending}
          onClick={kembalikan}
        >
          Kembalikan ke belum
        </Button>
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={idKolom}>Catatan mentor</label>

      <textarea
        id={idKolom}
        value={catatan}
        onChange={ubah}
        aria-invalid={pesanKolom !== null ? true : undefined}
        aria-describedby={
          pesanKolom !== null ? `${idKolom}-error` : undefined
        }
      />

      {pesanKolom && (
        <p id={`${idKolom}-error`} role="alert">
          {pesanKolom}
        </p>
      )}

      {pesanUmum && <p role="alert">{pesanUmum}</p>}

      <Button
        ukuran="sm"
        disabled={review.isPending}
        onClick={tandaiSudah}
      >
        {review.isPending
          ? "Menyimpan..."
          : "Tandai sudah direview"}
      </Button>
    </div>
  );
}
