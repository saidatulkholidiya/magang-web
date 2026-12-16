import "@testing-library/jest-dom/vitest";
import {
  afterAll,
  afterEach,
  beforeAll,
  vi,
} from "vitest";
import { cleanup } from "@testing-library/react";
import { server } from "./server";

// Menyalakan MSW sebelum seluruh pengujian berjalan.
beforeAll(() => {
  server.listen({
    onUnhandledRequest: "error",
  });
});

// Membersihkan kondisi setelah setiap pengujian.
afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.classList.remove("dark");
  vi.unstubAllGlobals();
  server.resetHandlers();
});

// Mematikan MSW setelah seluruh pengujian selesai.
afterAll(() => {
  server.close();
});

if (typeof window.matchMedia !== "function") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}
