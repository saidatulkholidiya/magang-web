import { useEffect, useState } from "react";

export function useLocalStorage<T>(
  kunci: string,
  awal: T,
  valid: (nilai: unknown) => nilai is T,
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [nilai, setNilai] = useState<T>(() => {
    try {
      const tersimpan = localStorage.getItem(kunci);

      if (tersimpan === null) {
        return awal;
      }

      const hasil: unknown = JSON.parse(tersimpan);
      return valid(hasil) ? hasil : awal;
    } catch {
      return awal;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(kunci, JSON.stringify(nilai));
    } catch {
      // Aplikasi tetap berjalan jika penyimpanan tidak tersedia.
    }
  }, [kunci, nilai]);

  return [nilai, setNilai];
}
