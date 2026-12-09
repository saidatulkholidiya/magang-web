import { z } from "zod";

function urlValid(teks: string): boolean {
  try {
    const url = new URL(teks);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const skemaFormJurnal = z.object({
  kegiatan: z.string().trim()
    .min(10, "Kegiatan minimal 10 karakter"),

  hambatan: z.string().trim()
    .max(200, "Hambatan maksimal 200 karakter"),

  linkCommit: z.string().trim()
    .refine(
      (nilai) => nilai === "" || urlValid(nilai),
      "Link commit harus berupa URL yang valid",
    ),
});

export type FormJurnal = z.infer<typeof skemaFormJurnal>;