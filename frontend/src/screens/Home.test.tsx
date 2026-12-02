import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import { getSessionToken, setSessionToken, clearSessionToken } from "@/lib/api";
import Home from "./Home";

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/home"]}>
      <Home />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  clearSessionToken();
});

describe("Home screen — sign out", () => {
  it("[AC-007] ends the session and returns to sign-in when confirmed", async () => {
    setSessionToken(crypto.randomUUID());
    const postSpy = vi.spyOn(api, "POST").mockResolvedValue({
      data: {},
      error: undefined,
      response: { status: 200 } as Response,
    } as never);

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith("/auth/logout");
    });
    await waitFor(() => expect(getSessionToken()).toBeNull());
  });

  it("[AC-007] still ends the session locally when the server call fails", async () => {
    setSessionToken(crypto.randomUUID());
    vi.spyOn(api, "POST").mockRejectedValue(new Error("network down"));

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(getSessionToken()).toBeNull());
  });

  it("[AC-007] dismissing the confirmation keeps the session", () => {
    setSessionToken(crypto.randomUUID());
    const postSpy = vi.spyOn(api, "POST");

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    fireEvent.click(screen.getByRole("button", { name: "Stay" }));

    expect(postSpy).not.toHaveBeenCalled();
    expect(getSessionToken()).not.toBeNull();
    expect(screen.queryByRole("dialog", { name: "Confirm sign out" })).not.toBeInTheDocument();
  });
});
