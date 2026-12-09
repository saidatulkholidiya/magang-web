import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiError } from "../api/errors";
import { pesanUntukPengguna } from "../api/pesan";

export function terapkanErrorServer<T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  kolomDikenal: readonly Path<T>[],
): void {
  // Bukan error validasi (jaringan, 403, 500, ...): tampilkan sebagai pesan umum di atas form
  if (error.kode !== "VALIDATION_ERROR") {
    setError("root.server", { message: pesanUntukPengguna(error) });
    return;
  }

  const umum: string[] = [];

  for (const d of error.detail) {
    const kolom = kolomDikenal.find((k) => k === d.field);   // tanpa as: hanya kolom yang memang ada di form
    if (kolom !== undefined) {
      setError(kolom, { type: "server", message: d.pesan });
    } else {
      umum.push(`${d.field}: ${d.pesan}`);                   // mis. lampiran.1.url yang tidak ada kolomnya
    }
  }

  if (umum.length > 0) setError("root.server", { message: umum.join("; ") });
}