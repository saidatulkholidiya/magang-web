
import { Navigate, useLocation, useNavigate } from "react-router";

import { useAuth } from "../components/auth/useAuth";
import { FormLogin } from "../components/auth/FormLogin";
import { ambilTujuan } from "../auth/tujuan";

export function HalamanLogin() {
  const { auth } = useAuth();
  const lokasi = useLocation();
  const navigate = useNavigate();

  if (auth.status === "masuk") {
    return <Navigate to={ambilTujuan(lokasi.state)} replace />;
  }

  if (auth.status === "memeriksa") {
    return <p role="status">Memeriksa sesi...</p>;
  }

  return (
    <main>
      <h1>Jurnal Magang</h1>
      <FormLogin
        onBerhasil={() =>
          navigate(ambilTujuan(lokasi.state), { replace: true })
        }
      />
    </main>
  );
}
