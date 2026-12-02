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

describe("Home screen — composer", () => {
  it("[AC-014] prepends the new post to the feed on success", async () => {
    setSessionToken(crypto.randomUUID());
    vi.spyOn(api, "POST").mockResolvedValue({
      data: {
        id: "p-9999",
        author_id: "u-1",
        author_username: "danaokoye",
        content: "Hello world",
        reply_count: 0,
        like_count: 0,
        repost_count: 0,
        created_at: new Date().toISOString(),
      },
      error: undefined,
      response: { status: 201 } as Response,
    } as never);

    renderScreen();
    fireEvent.change(screen.getByTestId("composer-input"), {
      target: { value: "Hello world" },
    });
    fireEvent.click(screen.getByTestId("composer-submit"));

    await waitFor(() => {
      expect(screen.getAllByText(/Hello world/).length).toBeGreaterThan(0);
    });
  });

  it("[AC-015] shows composer-overlimit and blocks submission when over the limit", () => {
    setSessionToken(crypto.randomUUID());
    renderScreen();
    fireEvent.change(screen.getByTestId("composer-input"), {
      target: { value: "a".repeat(510) },
    });

    expect(screen.getByTestId("composer-overlimit")).toHaveTextContent("10 over the limit");
    expect(screen.getByTestId("composer-submit")).toBeDisabled();
  });

  it("[AC-016] blocks submission when text is empty or whitespace only", () => {
    setSessionToken(crypto.randomUUID());
    renderScreen();
    fireEvent.change(screen.getByTestId("composer-input"), {
      target: { value: "   " },
    });

    expect(screen.getByTestId("composer-submit")).toBeDisabled();
  });

  it("[AC-017] offers no media attachment option in the composer", () => {
    setSessionToken(crypto.randomUUID());
    renderScreen();

    expect(screen.queryByLabelText(/attach/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /attach/i })).not.toBeInTheDocument();
    expect(document.querySelector('input[type="file"]')).not.toBeInTheDocument();
  });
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
