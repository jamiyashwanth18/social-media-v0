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

function explorePost(id: string, content: string, createdAt: string) {
  return {
    id,
    authorId: "u-" + id,
    authorUsername: "author_" + id,
    content,
    replyCount: 0,
    likeCount: 0,
    repostCount: 0,
    createdAt,
    edited: false,
  };
}

function mockExploreGet(postsByCall: Array<ReturnType<typeof explorePost>[]>) {
  let call = 0;
  return vi.spyOn(api, "GET").mockImplementation(async (path: string) => {
    if (path === "/feed/explore") {
      const posts = postsByCall[Math.min(call, postsByCall.length - 1)];
      call += 1;
      return { data: { posts }, error: undefined, response: { status: 200 } as Response } as never;
    }
    return { data: {}, error: undefined, response: { status: 200 } as Response } as never;
  });
}

function mockFeedGet(options: {
  explore?: ReturnType<typeof explorePost>[];
  following?: ReturnType<typeof explorePost>[];
}) {
  const explore = options.explore ?? [];
  const following = options.following ?? [];
  return vi.spyOn(api, "GET").mockImplementation(async (path: string) => {
    if (path === "/feed/explore") {
      return {
        data: { posts: explore },
        error: undefined,
        response: { status: 200 } as Response,
      } as never;
    }
    if (path === "/feed/following") {
      return {
        data: { posts: following },
        error: undefined,
        response: { status: 200 } as Response,
      } as never;
    }
    return { data: {}, error: undefined, response: { status: 200 } as Response } as never;
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  clearSessionToken();
});

describe("Home screen — explore feed", () => {
  it("[AC-025] shows explore posts newest first", async () => {
    setSessionToken(crypto.randomUUID());
    mockExploreGet([
      [
        explorePost("p-2", "Newest post", "2026-12-02T10:00:00Z"),
        explorePost("p-1", "Older post", "2026-12-01T10:00:00Z"),
      ],
    ]);

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: /Explore/ }));

    await waitFor(() => {
      expect(screen.getByText("Newest post")).toBeInTheDocument();
    });
    const rows = screen.getAllByText(/Newest post|Older post/);
    expect(rows[0]).toHaveTextContent("Newest post");
    expect(rows[1]).toHaveTextContent("Older post");
  });

  it("[AC-026] a reload reflects a post removed since the previous load", async () => {
    setSessionToken(crypto.randomUUID());
    mockExploreGet([
      [
        explorePost("p-2", "Still here", "2026-12-02T10:00:00Z"),
        explorePost("p-1", "Will be removed", "2026-12-01T10:00:00Z"),
      ],
      [explorePost("p-2", "Still here", "2026-12-02T10:00:00Z")],
    ]);

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: /Explore/ }));
    await waitFor(() => {
      expect(screen.getByText("Will be removed")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Sync feed" }));

    await waitFor(() => {
      expect(screen.queryByText("Will be removed")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Still here")).toBeInTheDocument();
  });
});

describe("Home screen — following feed", () => {
  it("[AC-027] shows followed users' posts newest first", async () => {
    setSessionToken(crypto.randomUUID());
    mockFeedGet({
      following: [
        explorePost("p-2", "Newest followed post", "2026-12-02T10:00:00Z"),
        explorePost("p-1", "Older followed post", "2026-12-01T10:00:00Z"),
      ],
    });

    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Newest followed post")).toBeInTheDocument();
    });
    const rows = screen.getAllByText(/Newest followed post|Older followed post/);
    expect(rows[0]).toHaveTextContent("Newest followed post");
    expect(rows[1]).toHaveTextContent("Older followed post");
  });

  it("[AC-028] shows an empty-state message encouraging following or exploring when following no one", async () => {
    setSessionToken(crypto.randomUUID());
    mockFeedGet({ following: [] });

    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Your following feed is empty")).toBeInTheDocument();
    });
    expect(
      screen.getByText("Follow some people or visit the explore feed to find posts worth reading."),
    ).toBeInTheDocument();
  });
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
