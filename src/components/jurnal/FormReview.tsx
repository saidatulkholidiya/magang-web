import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { keApiError } from "../../api/errors";
import type { Jurnal } from "../../api/types";
import { useReviewJurnal } from "../../hooks/jurnal";
import { skemaFormReview } from "../../schema/review";
import type { FormReview as NilaiFormReview } from "../../schema/review";
import { terapkanErrorServer } from "../../utils/errorForm";
import { Button } from "../ui/Button";

const KOLOM = ["statusReview", "catatan"] as const;

// Ubah nilai form menjadi body API (union sesuai dokumen: catatan wajib saat "sudah")
function keBodyReview(nilai: NilaiFormReview) {
  return nilai.statusReview === "sudah"
    ? { statusReview: "sudah" as const, catatan: nilai.catatan }
    : { statusReview: "belum" as const, ...(nilai.catatan !== "" && { catatan: nilai.catatan }) };
}

export function FormReview({ jurnal }: { jurnal: Jurnal }) {
  const review = useReviewJurnal();

  const {
  register,
  handleSubmit,
  setError,
  reset,
  control,
  formState: { errors, isSubmitting },
} = useForm<NilaiFormReview>({
  resolver: zodResolver(skemaFormReview),
  defaultValues: {
    statusReview: "sudah",
    catatan: jurnal.catatanMentor ?? "",
  },
});

const status = useWatch({
  control,
  name: "statusReview",
});  

  const kirim = handleSubmit(async (nilai) => {
    try {
      await review.mutateAsync({ id: jurnal.id, ...keBodyReview(nilai) });
      reset({ statusReview: nilai.statusReview, catatan: nilai.catatan });
    } catch (err) {
      terapkanErrorServer(keApiError(err), setError, KOLOM);
    }
  });

  const idStatus = `status-${jurnal.id}`;
  const idCatatan = `catatan-${jurnal.id}`;

  return (
    <form onSubmit={kirim} noValidate>
      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}

      <label htmlFor={idStatus}>Status review</label>
      <select id={idStatus} {...register("statusReview")}>
        <option value="sudah">Sudah direview</option>
        <option value="belum">Kembalikan ke belum</option>
      </select>

      <label htmlFor={idCatatan}>Catatan {status === "sudah" ? "(wajib)" : "(opsional)"}</label>
      <textarea
        id={idCatatan}
        aria-invalid={errors.catatan ? true : undefined}
        aria-describedby={errors.catatan ? `${idCatatan}-error` : undefined}
        {...register("catatan")}
      />
      {errors.catatan && <p id={`${idCatatan}-error`} role="alert">{errors.catatan.message}</p>}

      <Button type="submit" ukuran="sm" disabled={isSubmitting}>
        {isSubmitting ? "Menyimpan..." : "Simpan review"}
      </Button>
    </form>
  );
}