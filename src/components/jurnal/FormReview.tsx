import { useState } from "react";
import { reviewJurnal } from "../../api/jurnal";
import { keApiError } from "../../api/errors";
import type { ApiError } from "../../api/errors";
import type { ReviewBaru } from "../../api/types";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";

interface FormReviewProps {
  jurnalId: number;
  statusSaatIni: "belum" | "sudah";
  onBerhasil: () => void;
}

export function FormReview({
  jurnalId,
  statusSaatIni,
  onBerhasil,
}: FormReviewProps) {
  const [statusReview, setStatusReview] =
    useState<"belum" | "sudah">(statusSaatIni);
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState<ApiError | null>(null);
  const [pesanValidasi, setPesanValidasi] = useState("");
  const [memuat, setMemuat] = useState(false);

  async function kirimReview() {
    setError(null);
    setPesanValidasi("");

    if (statusReview === "sudah" && catatan.trim().length < 5) {
      setPesanValidasi(
        "Catatan minimal 5 karakter jika jurnal dinyatakan sudah."
      );
      return;
    }

    const data: ReviewBaru =
      statusReview === "sudah"
        ? { statusReview: "sudah", catatan: catatan.trim() }
        : { statusReview: "belum", catatan: catatan.trim() || undefined };

    setMemuat(true);

    try {
      await reviewJurnal(jurnalId, data);
      setCatatan("");
      onBerhasil();
    } catch (err: unknown) {
      setError(keApiError(err));
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div>
      <h3>Review Jurnal</h3>

      {pesanValidasi && (
        <Alert tipe="bahaya">{pesanValidasi}</Alert>
      )}

      {error && (
        <Alert tipe="bahaya">
          {error.kode === "VALIDATION_ERROR"
            ? error.detail.map((item) => item.pesan).join(", ") || error.message
            : error.kode === "FORBIDDEN"
              ? "Kamu tidak memiliki akses untuk memberikan review."
              : error.message}
        </Alert>
      )}

      <label htmlFor={`status-review-${jurnalId}`}>
        Status review
      </label>
      <select
        id={`status-review-${jurnalId}`}
        value={statusReview}
        onChange={(event) =>
          setStatusReview(event.target.value as "belum" | "sudah")
        }
      >
        <option value="belum">Belum</option>
        <option value="sudah">Sudah</option>
      </select>

      <label htmlFor={`catatan-review-${jurnalId}`}>
        Catatan mentor
      </label>
      <textarea
        id={`catatan-review-${jurnalId}`}
        value={catatan}
        onChange={(event) => setCatatan(event.target.value)}
        placeholder="Tulis catatan review..."
        rows={3}
      />

      {statusReview === "sudah" && (
        <small>Catatan minimal 5 karakter.</small>
      )}

      <Button onClick={kirimReview} disabled={memuat}>
        {memuat ? "Menyimpan..." : "Simpan Review"}
      </Button>
    </div>
  );
}
