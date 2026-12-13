
import type { FilterApiJurnal } from "../lib/paramJurnal";

export const kunciJurnal = {
  semua: ["jurnal"] as const,

  saya: (halaman: number) =>
    ["jurnal", "saya", { halaman }] as const,

  sayaSemua: ["jurnal", "saya"] as const,

  mentor: (filter: FilterApiJurnal) =>
    ["jurnal", "mentor", filter] as const,

  mentorSemua: ["jurnal", "mentor"] as const,

  detail: (id: number | null) =>
    ["jurnal", "detail", id] as const,
};

export const kunciProfil = {
  saya: ["profil", "saya"] as const,
};
