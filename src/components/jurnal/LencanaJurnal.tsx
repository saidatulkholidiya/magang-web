
import { useJurnalSaya } from "../../hooks/jurnal";

type Props = {
  halaman: number;
};

export function LencanaJurnal({ halaman }: Props) {
  const query = useJurnalSaya(halaman);

  if (!query.data) {
    return null;
  }

  return (
    <p>
      Pengamat tambahan: {query.data.daftar.length} jurnal
    </p>
  );
}
