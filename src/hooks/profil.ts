
import { queryOptions, useQuery } from "@tanstack/react-query";
import { ambilProfil } from "../api/auth";
import { kunciProfil } from "../api/kunci";

export const profilOptions = () =>
  queryOptions({
    queryKey: kunciProfil.saya,
    queryFn: ({ signal }) => ambilProfil(signal),
  });

export function useProfil() {
  return useQuery(profilOptions());
}
