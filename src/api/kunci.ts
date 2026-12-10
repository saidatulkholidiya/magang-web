
export const kunciJurnal = {
  semua: ["jurnal"] as const,

  saya: (halaman: number) =>
    ["jurnal", "saya", { halaman }] as const,

  sayaSemua: ["jurnal", "saya"] as const,

  // Pada uji Soal 11, statusReview sengaja dihilangkan
  // untuk membuktikan bahwa kedua filter bisa berbagi cache.
  mentor: (filter: {
    halaman: number;
    statusReview?: "belum" | "sudah";
  }) => ["jurnal", "mentor", filter] as const,

  mentorSemua: ["jurnal", "mentor"] as const,

  detail: (id: number | null) =>
    ["jurnal", "detail", id] as const,
};

export const kunciProfil = {
  saya: ["profil", "saya"] as const,
};
