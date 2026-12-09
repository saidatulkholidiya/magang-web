
export const kunciJurnal = {
  semua: ["jurnal"] as const,

  saya: (halaman: number) =>
    ["jurnal", "saya", { halaman }] as const,

  sayaSemua: ["jurnal", "saya"] as const,

  mentor: (filter: {
    halaman: number;
    statusReview?: "belum" | "sudah";
  }) => ["jurnal", "mentor", filter] as const,

  mentorSemua: ["jurnal", "mentor"] as const,

  // Percobaan Soal 5: statusReview dihilangkan dari query key.
  // Akibatnya, filter belum dan sudah menggunakan cache yang sama.
  // mentor: (filter: {
  //   halaman: number;
  //   statusReview?: "belum" | "sudah";
  // }) => ["jurnal", "mentor", { halaman: filter.halaman }] as const,

  detail: (id: number | null) =>
    ["jurnal", "detail", id] as const,
};

export const kunciProfil = {
  saya: ["profil", "saya"] as const,
};
