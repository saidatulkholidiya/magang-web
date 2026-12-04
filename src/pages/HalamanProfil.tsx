
/*
Eksperimen Soal 6: Retry bawaan TanStack Query.

Jurnal 999999 tidak ada, sehingga server memberikan respons 404.
Percobaan ini digunakan untuk membandingkan retry bawaan
dengan retry custom.
*/

// import { useQuery } from "@tanstack/react-query";
// import { ambilJurnal } from "../api/jurnal";

// function PercobaanRetry() {
//   const query = useQuery({
//     queryKey: ["percobaan", "retry"],
//     queryFn: ({ signal }) => ambilJurnal(999999, signal),
//   });

//   return (
//     <p>
//       SEMENTARA: {query.status} / gagal {query.failureCount}x
//     </p>
//   );
// }

export function HalamanProfil() {
  return (
    <section>
      <h2>Profil</h2>
      <p>Halaman profil dilengkapi di hari berikutnya.</p>

      {/*
      Eksperimen Soal 6:
      <PercobaanRetry />
      */}

      {/*
      Eksperimen sebelumnya: lima permintaan bersamaan.

      <button
        type="button"
        onClick={() => {
          void Promise.all([
            ambilProfil(),
            ambilProfil(),
            ambilProfil(),
            ambilProfil(),
            ambilProfil(),
          ]).catch((err) => {
            console.error("Pengujian lima permintaan gagal:", err);
          });
        }}
      >
        Uji lima permintaan
      </button>
      */}
    </section>
  );
}
