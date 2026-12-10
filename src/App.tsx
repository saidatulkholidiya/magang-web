import { Navigate, Route, Routes } from "react-router";

import { LayoutAplikasi } from "./components/layout/LayoutAplikasi";
import { RutePrivat } from "./routes/RutePrivat";
import { RuteRole } from "./routes/RuteRole";

import { HalamanLampiran } from "./pages/HalamanLampiran";
import { Halaman403 } from "./pages/Halaman403";
import { Halaman404 } from "./pages/Halaman404";
import { HalamanDetailJurnal } from "./pages/HalamanDetailJurnal";
import { HalamanJurnal } from "./pages/HalamanJurnal";
import { HalamanJurnalBaru } from "./pages/HalamanJurnalBaru";
import { HalamanLogin } from "./pages/HalamanLogin";
import { HalamanMentorJurnal } from "./pages/HalamanMentorJurnal";
import { HalamanProfil } from "./pages/HalamanProfil";

import "./App.css";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<HalamanLogin />} />
      <Route path="/403" element={<Halaman403 />} />

      {/* Semua rute di bawah ini membutuhkan login */}
      <Route element={<RutePrivat />}>
        <Route element={<LayoutAplikasi />}>
          <Route index element={<Navigate to="/jurnal" replace />} />
          <Route path="jurnal" element={<HalamanJurnal />} />
          <Route path="jurnal/baru" element={<HalamanJurnalBaru />} />
          <Route path="jurnal/:id" element={<HalamanDetailJurnal />} />
          <Route
            path="jurnal/:id/lampiran/:nomor"
            element={<HalamanLampiran />}
          />
          <Route path="profil" element={<HalamanProfil />} />

          {/* Hanya mentor yang boleh membuka halaman ini */}
          <Route element={<RuteRole peran={["mentor"]} />}>
            <Route
              path="mentor/jurnal"
              element={<HalamanMentorJurnal />}
            />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Halaman404 />} />
    </Routes>
  );
}
