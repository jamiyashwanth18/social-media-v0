import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import * as apiLib from "@/lib/api";
import Screen from "./Hashtag";

void api;

function renderScreen(tag: string) {
  return render(
    <MemoryRouter initialEntries={[`/hashtag?tag=${tag}`]}>
      <Routes>
        <Route path="/hashtag" element={<Screen />} />
        <Route path="/profile" element={<div>Profile screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Hashtag screen", () => {
  it("[AC-024] renders posts for a tag in the order returned by getHashtagPosts", async () => {
    vi.spyOn(apiLib, "getHashtagPosts").mockResolvedValue([
      {
        id: "p-2",
        author_id: "u-2",
        author_username: "newest",
        content: "Second post #craft",
        created_at: "2026-12-02T10:00:00",
      },
      {
        id: "p-1",
        author_id: "u-1",
        author_username: "oldest",
        content: "First post #craft",
        created_at: "2026-12-01T10:00:00",
      },
    ] as never);

    renderScreen("craft");

    await waitFor(() => {
      expect(screen.getByTestId("hashtag-posts")).toBeInTheDocument();
    });

    const usernames = screen.getAllByText(/^@(newest|oldest)$/).map((el) => el.textContent);
    expect(usernames).toEqual(["@newest", "@oldest"]);
  });

  it("[AC-024] shows an empty state when there are no posts for the tag", async () => {
    vi.spyOn(apiLib, "getHashtagPosts").mockResolvedValue([]);

    renderScreen("nothingyet");

    await waitFor(() => {
      expect(screen.getByTestId("hashtag-empty")).toBeInTheDocument();
    });
    expect(screen.getByText("No posts yet")).toBeInTheDocument();
  });

  it("[AC-022/023/024] delegates hashtag/mention/link rendering to PostText", async () => {
    vi.spyOn(apiLib, "getHashtagPosts").mockResolvedValue([
      {
        id: "p-1",
        author_id: "u-1",
        author_username: "author",
        content: "See https://site.dev/x from @alice about #craft",
        created_at: "2026-12-01T10:00:00",
      },
    ] as never);

    renderScreen("craft");

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "https://site.dev/x" })).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "@alice" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "#craft" })).toBeInTheDocument();
  });
});
