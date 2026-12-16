
import { useId } from "react";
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

const KELAS_KOLOM =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-brand dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";

function keBodyReview(nilai: NilaiFormReview) {
  return nilai.statusReview === "sudah"
    ? { statusReview: "sudah" as const, catatan: nilai.catatan }
    : {
        statusReview: "belum" as const,
        ...(nilai.catatan !== "" && { catatan: nilai.catatan }),
      };
}

export function FormReview({ jurnal }: { jurnal: Jurnal }) {
  const uid = useId();
  const idStatus = `${uid}-status`;
  const idCatatan = `${uid}-catatan`;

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
      await review.mutateAsync({
        id: jurnal.id,
        ...keBodyReview(nilai),
      });

      reset({
        statusReview: nilai.statusReview,
        catatan: nilai.catatan,
      });
    } catch (err) {
      terapkanErrorServer(keApiError(err), setError, KOLOM);
    }
  });

  return (
    <form onSubmit={kirim} noValidate className="space-y-2">
      {errors.root?.server && (
        <p role="alert" className="text-sm text-danger dark:text-red-400">
          {errors.root.server.message}
        </p>
      )}

      <div>
        <label
          htmlFor={idStatus}
          className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Status review
        </label>

        <select
          id={idStatus}
          {...register("statusReview")}
          className={KELAS_KOLOM}
        >
          <option value="sudah">Sudah direview</option>
          <option value="belum">Kembalikan ke belum</option>
        </select>
      </div>

      <div>
        <label
          htmlFor={idCatatan}
          className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Catatan {status === "sudah" ? "(wajib)" : "(opsional)"}
        </label>

        <textarea
          id={idCatatan}
          aria-invalid={errors.catatan ? true : undefined}
          aria-describedby={
            errors.catatan ? `${idCatatan}-error` : undefined
          }
          {...register("catatan")}
          rows={3}
          className={KELAS_KOLOM}
        />

        {errors.catatan && (
          <p
            id={`${idCatatan}-error`}
            role="alert"
            className="mt-1 text-sm text-danger dark:text-red-400"
          >
            {errors.catatan.message}
          </p>
        )}
      </div>

      <Button type="submit" ukuran="sm" disabled={isSubmitting}>
        {isSubmitting ? "Menyimpan..." : "Simpan review"}
      </Button>
    </form>
  );
}
