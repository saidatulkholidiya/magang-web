
import type { ReactElement, ReactNode } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { AuthProvider } from "../components/auth/AuthProvider";

interface OpsiRender extends Omit<RenderOptions, "wrapper"> {
  rute?: string;
  denganAuth?: boolean;
}

export function renderDenganProvider(
  ui: ReactElement,
  {
    rute = "/",
    denganAuth = false,
    ...opsi
  }: OpsiRender = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  function Pembungkus({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[rute]}>
          {denganAuth ? (
            <AuthProvider>{children}</AuthProvider>
          ) : (
            children
          )}
        </MemoryRouter>
      </QueryClientProvider>
    );
  }

  return {
    user: userEvent.setup(),
    queryClient,
    ...render(ui, { wrapper: Pembungkus, ...opsi }),
  };
}
