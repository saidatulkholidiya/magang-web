
import type { ReactElement } from "react";
import {
  render,
  type RenderOptions,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { MemoryRouter } from "react-router";

interface OpsiRender extends Omit<RenderOptions, "wrapper"> {
  rute?: string;
}

export function renderDenganProvider(
  ui: ReactElement,
  { rute = "/", ...opsi }: OpsiRender = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  function Pembungkus({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[rute]}>
          {children}
        </MemoryRouter>
      </QueryClientProvider>
    );
  }

  return {
    user: userEvent.setup(),
    queryClient,
    ...render(ui, {
      wrapper: Pembungkus,
      ...opsi,
    }),
  };
}
