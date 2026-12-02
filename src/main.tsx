
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { AuthProvider } from "./components/auth/AuthProvider";
// import { ambilTujuan } from "./auth/tujuan";
import "./index.css";
import App from "./App";

// Uji useAuth di luar Provider
// Pengujian berhasil menampilkan error:
// "useAuth harus dipakai di dalam AuthProvider"
//
// import { useAuth } from "./components/auth/useAuth";
//
// function UjiLuar() {
//   useAuth();
//   return null;
// }

// SOAL 7: Eksperimen identitas nilai Context
// Hasil pengujian:
// Dengan useMemo dan useCallback, UjiKonteks tidak
// render ulang saat induk berubah.
// Tanpa keduanya, UjiKonteks render ulang setiap klik.
//
// import { memo, useState } from "react";
// import { useAuth } from "./components/auth/useAuth";
//
// const UjiKonteks = memo(function UjiKonteks() {
//   useAuth();
//   console.log("SEMENTARA render UjiKonteks");
//   return null;
// });
//
// function Induk() {
//   const [hitung, setHitung] = useState(0);
//
//   return (
//     <>
//       <button onClick={() => setHitung(hitung + 1)}>
//         Render induk ({hitung})
//       </button>
//       <AuthProvider>
//         <UjiKonteks />
//         <App />
//       </AuthProvider>
//     </>
//   );
// }

// Pengujian fungsi ambilTujuan dengan 10 input
// Hasil pengujian: 10 input berhasil sesuai harapan.
// Dua path internal dipertahankan, sedangkan delapan
// input tidak valid menggunakan tujuan bawaan "/jurnal".
//
//
// console.table(
//   [
//     ["path normal", { dari: "/jurnal?halaman=2" }],
//     ["kosong", { dari: "" }],
//     ["undefined", undefined],
//     ["//evil.com", { dari: "//evil.com" }],
//     ["https://evil.com", { dari: "https://evil.com" }],
//     ["/\\evil.com", { dari: "/\\evil.com" }],
//     ["/login", { dari: "/login" }],
//     ["objek tanpa dari", { lain: 1 }],
//     ["dari berupa angka", { dari: 5 }],
//     ["/jurnal?x=1", { dari: "/jurnal?x=1" }],
//   ].map(([nama, state]) => ({
//     nama,
//     hasil: ambilTujuan(state),
//   })),
// );

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
