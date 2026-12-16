import { useEffect } from "react";
import { useLocalStorage } from "../../hooks/useLocalStorage";

type Tema = "terang" | "gelap" | "sistem";

const adalahTema = (nilai: unknown): nilai is Tema =>
  nilai === "terang" || nilai === "gelap" || nilai === "sistem";

export function PilihTema() {
  const [tema, setTema] = useLocalStorage<Tema>(
    "tema",
    "sistem",
    adalahTema,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const terapkanTema = () => {
      const gelap =
        tema === "gelap" || (tema === "sistem" && media.matches);

      document.documentElement.classList.toggle("dark", gelap);
    };

    terapkanTema();
    media.addEventListener("change", terapkanTema);

    return () => {
      media.removeEventListener("change", terapkanTema);
    };
  }, [tema]);

  return (
    <label className="text-sm text-slate-700 dark:text-slate-200">
      <span className="sr-only">Tema tampilan</span>

      <select
        aria-label="Tema tampilan"
        value={tema}
        onChange={(e) => {
          const nilai = e.target.value;

          if (adalahTema(nilai)) {
            setTema(nilai);
          }
        }}
        className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
      >
        <option value="sistem">Ikuti sistem</option>
        <option value="terang">Terang</option>
        <option value="gelap">Gelap</option>
      </select>
    </label>
  );
}
