import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import Screen from "./Profile";

function renderScreen(username: string) {
  return render(
    <MemoryRouter initialEntries={[`/profile?username=${username}`]}>
      <Screen />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Profile screen", () => {
  it("[AC-009] shows the username, display name, bio and posts in reverse-chronological order", async () => {
    vi.spyOn(api, "GET").mockImplementation(((path: string) => {
      if (path === "/users/{username}") {
        return Promise.resolve({
          data: {
            username: "teodora.ilic",
            displayName: "Teodora Ilić",
            bio: "Typesetting, archives and the Belgrade tram network.",
          },
          error: undefined,
          response: { status: 200 } as Response,
        });
      }
      return Promise.resolve({
        data: [
          {
            id: "2",
            content: "Newest thought",
            createdAt: "2026-12-02T07:18:00",
            likeCount: 1,
            replyCount: 0,
            repostCount: 0,
          },
          {
            id: "1",
            content: "Older thought",
            createdAt: "2026-11-30T15:44:00",
            likeCount: 2,
            replyCount: 0,
            repostCount: 0,
          },
        ],
        error: undefined,
        response: { status: 200 } as Response,
      });
    }) as never);

    renderScreen("teodora.ilic");

    expect(await screen.findByTestId("profile-username")).toHaveTextContent("@teodora.ilic");
    expect(screen.getByTestId("profile-display-name")).toHaveTextContent("Teodora Ilić");
    expect(screen.getByTestId("profile-bio")).toHaveTextContent(
      "Typesetting, archives and the Belgrade tram network.",
    );

    const posts = screen.getAllByTestId("profile-post");
    expect(posts).toHaveLength(2);
    expect(posts[0]).toHaveTextContent("Newest thought");
    expect(posts[1]).toHaveTextContent("Older thought");
  });

  it("[AC-010] shows a clear not-found message when the username does not exist", async () => {
    vi.spyOn(api, "GET").mockResolvedValue({
      data: undefined,
      error: undefined,
      response: { status: 404 } as Response,
    } as never);

    renderScreen("nobody-here");

    await waitFor(() => {
      expect(screen.getByTestId("profile-not-found")).toHaveTextContent("User not found");
    });
    expect(screen.queryByTestId("profile-username")).not.toBeInTheDocument();
  });
});
