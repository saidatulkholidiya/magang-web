
import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { request } from "../../api/client";
import { HalamanLogin } from "../../pages/HalamanLogin";
import { RutePrivat } from "../../routes/RutePrivat";
import {
  API,
  balasError,
  balasSukses,
  buatPeserta,
} from "../../test/handlers";
import { renderDenganProvider } from "../../test/render";
import { server } from "../../test/server";

function TombolPanggil() {
  return (
    <button
      type="button"
      onClick={() =>
        void request("GET", "/jurnal").catch(() => undefined)
      }
    >
      Panggil API
    </button>
  );
}

describe("sesi berakhir", () => {
  it("refresh yang ditolak mengakhiri sesi dan mengarahkan pengguna ke login", async () => {
    let panggilanRefresh = 0;

    server.use(
      http.post(`${API}/auth/refresh`, () => {
        panggilanRefresh += 1;

        return panggilanRefresh === 1
          ? HttpResponse.json(
              balasSukses({ accessToken: "token-awal" }),
            )
          : balasError(401, "UNAUTHORIZED", "Sesi habis");
      }),

      http.get(`${API}/me`, () =>
        HttpResponse.json(balasSukses(buatPeserta())),
      ),

      http.get(`${API}/jurnal`, () =>
        balasError(401, "TOKEN_EXPIRED", "Token kedaluwarsa"),
      ),
    );

    const { user } = renderDenganProvider(
      <Routes>
        <Route path="/login" element={<HalamanLogin />} />

        <Route element={<RutePrivat />}>
          <Route
            path="/jurnal"
            element={<TombolPanggil />}
          />
        </Route>
      </Routes>,
      {
        rute: "/jurnal",
        denganAuth: true,
      },
    );

    await user.click(
      await screen.findByRole("button", {
        name: "Panggil API",
      }),
    );

    expect(
      await screen.findByLabelText(/email/i),
    ).toBeInTheDocument();

    expect(panggilanRefresh).toBe(2);
  });
});
