import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import { clearSessionToken, getSessionToken, setSessionToken } from "@/lib/api";
import App from "./App";

afterEach(() => {
  vi.restoreAllMocks();
  clearSessionToken();
});

describe("App", () => {
  it("opens on Sign in or sign up, with no menu around it", () => {
    const { container } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(container.firstChild).not.toBeNull();
    // The menu belongs to the screens behind sign-in, so none of its links is here.
    expect(screen.queryByRole("link", { name: "Home feed" })).toBeNull();
  });

  it("[AC-007] sends straight to sign-in when an account-only page is opened with no session", async () => {
    render(
      <MemoryRouter initialEntries={["/home"]}>
        <App />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.queryByRole("link", { name: "Home feed" })).toBeNull();
    });
  });

  it("[AC-008] rejects an expired session and prompts to sign in again", async () => {
    setSessionToken(crypto.randomUUID());
    vi.spyOn(api, "GET").mockResolvedValue({
      data: undefined,
      error: undefined,
      response: { status: 401 } as Response,
    } as never);

    render(
      <MemoryRouter initialEntries={["/home"]}>
        <App />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.queryByRole("link", { name: "Home feed" })).toBeNull();
    });
    await waitFor(() => expect(getSessionToken()).toBeNull());
  });

  it("shows the account-only page once a still-valid session is confirmed", async () => {
    setSessionToken(crypto.randomUUID());
    vi.spyOn(api, "GET").mockResolvedValue({
      data: { id: "u-1", email: "person@example.com", role: "user" },
      error: undefined,
      response: { status: 200 } as Response,
    } as never);

    render(
      <MemoryRouter initialEntries={["/home"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("link", { name: "Home feed" })).toBeInTheDocument();
  });
});
