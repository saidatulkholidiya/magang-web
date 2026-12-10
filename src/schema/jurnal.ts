
import { z } from "zod";

function urlValid(nilai: string) {
  try {
    const url = new URL(nilai);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const skemaFormJurnal = z.object({
  kegiatan: z
    .string()
    .trim()
    .min(10, "Kegiatan minimal 10 karakter")
    //.min(1, "Kegiatan tidak boleh kosong")
    .max(2000, "Kegiatan maksimal 2000 karakter"),

  hambatan: z
    .string()
    .trim()
    .max(2000, "Hambatan maksimal 2000 karakter"),

  linkCommit: z
    .string()
    .trim()
    .refine(
      (nilai) => nilai === "" || urlValid(nilai),
      "Link commit harus berupa URL yang valid",
    ),
});

export type FormJurnal = z.infer<typeof skemaFormJurnal>;
