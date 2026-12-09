
import { useState } from "react";
import { pesanUntukPengguna } from "../../api/pesan";
import type { Jurnal } from "../../api/types";
import { useReviewDetailOptimistis } from "../../hooks/jurnal";
import { Button } from "../ui/Button";

export function AksiReviewDetail({ jurnal }: { jurnal: Jurnal }) {
  const review = useReviewDetailOptimistis(jurnal.id);
  const [catatan, setCatatan] = useState("");
  const [pesanLokal, setPesanLokal] = useState<string | null>(null);

  function tandaiSudah() {
    if (catatan.trim().length < 5) {
      setPesanLokal("Catatan minimal 5 karakter.");
      return;
    }

    setPesanLokal(null);

    review.mutate({
      statusReview: "sudah",
      catatan: catatan.trim(),
    });
  }

  return (
    <div>
      {jurnal.statusReview === "belum" ? (
        <>
          <label htmlFor="catatan-detail">Catatan mentor</label>

          <textarea
            id="catatan-detail"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
          />

          {pesanLokal && <p role="alert">{pesanLokal}</p>}

          <Button
            ukuran="sm"
            disabled={review.isPending}
            onClick={tandaiSudah}
          >
            {review.isPending ? "Menyimpan..." : "Tandai sudah"}
          </Button>
        </>
      ) : (
        <Button
          ukuran="sm"
          variant="secondary"
          disabled={review.isPending}
          onClick={() =>
            review.mutate({ statusReview: "belum" })
          }
        >
          Kembalikan ke belum
        </Button>
      )}

      {review.isError && (
        <p role="alert">
          {pesanUntukPengguna(review.error)}
        </p>
      )}
    </div>
  );
}
