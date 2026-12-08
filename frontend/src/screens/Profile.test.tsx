import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import Screen from "./Profile";

function mockOwnerProfile() {
  vi.spyOn(api, "GET").mockImplementation(((path: string) => {
    if (path === "/users/{username}") {
      return Promise.resolve({
        data: {
          username: "teodora.ilic",
          displayName: "Teodora Ilić",
          bio: "Original bio.",
        },
        error: undefined,
        response: { status: 200 } as Response,
      });
    }
    if (path === "/auth/me") {
      return Promise.resolve({
        data: { id: "1", email: "teodora@example.com", role: "user", username: "teodora.ilic" },
        error: undefined,
        response: { status: 200 } as Response,
      });
    }
    return Promise.resolve({
      data: [],
      error: undefined,
      response: { status: 200 } as Response,
    });
  }) as never);
}

function mockOtherUserProfile() {
  vi.spyOn(api, "GET").mockImplementation(((path: string) => {
    if (path === "/users/{username}") {
      return Promise.resolve({
        data: {
          username: "someone.else",
          displayName: "Someone Else",
          bio: "Their bio.",
        },
        error: undefined,
        response: { status: 200 } as Response,
      });
    }
    if (path === "/auth/me") {
      return Promise.resolve({
        data: { id: "1", email: "teodora@example.com", role: "user", username: "teodora.ilic" },
        error: undefined,
        response: { status: 200 } as Response,
      });
    }
    return Promise.resolve({
      data: [],
      error: undefined,
      response: { status: 200 } as Response,
    });
  }) as never);
}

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

  it("[AC-011] lets the owner edit display name and bio and save successfully", async () => {
    mockOwnerProfile();
    vi.spyOn(api, "PATCH").mockResolvedValue({
      data: { username: "teodora.ilic", displayName: "Teodora I.", bio: "Updated bio." },
      error: undefined,
      response: { status: 200 } as Response,
    } as never);

    const user = userEvent.setup();
    renderScreen("teodora.ilic");

    const editButton = await screen.findByTestId("profile-edit-button");
    await user.click(editButton);

    const nameInput = screen.getByTestId("profile-edit-display-name");
    const bioInput = screen.getByTestId("profile-edit-bio");
    await user.clear(nameInput);
    await user.type(nameInput, "Teodora I.");
    await user.clear(bioInput);
    await user.type(bioInput, "Updated bio.");

    await user.click(screen.getByTestId("profile-save-button"));

    await waitFor(() => {
      expect(screen.getByTestId("profile-display-name")).toHaveTextContent("Teodora I.");
    });
    expect(screen.getByTestId("profile-bio")).toHaveTextContent("Updated bio.");
    expect(screen.queryByTestId("profile-edit-form")).not.toBeInTheDocument();
  });

  it("[AC-012] shows the length-limit message when the bio is too long and keeps the previous values", async () => {
    mockOwnerProfile();
    vi.spyOn(api, "PATCH").mockResolvedValue({
      data: undefined,
      error: undefined,
      response: { status: 422 } as Response,
    } as never);

    const user = userEvent.setup();
    renderScreen("teodora.ilic");

    const editButton = await screen.findByTestId("profile-edit-button");
    await user.click(editButton);

    await user.click(screen.getByTestId("profile-save-button"));

    await waitFor(() => {
      expect(screen.getByTestId("profile-bio-error")).toHaveTextContent(
        "Bio must be 160 characters or fewer",
      );
    });
    expect(screen.getByTestId("profile-bio")).toHaveTextContent("Original bio.");
    expect(screen.getByTestId("profile-display-name")).toHaveTextContent("Teodora Ilić");
  });

  it("[AC-013] offers no edit controls when viewing another user's profile", async () => {
    mockOtherUserProfile();

    renderScreen("someone.else");

    expect(await screen.findByTestId("profile-username")).toHaveTextContent("@someone.else");
    expect(screen.queryByTestId("profile-edit-button")).not.toBeInTheDocument();
    expect(screen.queryByTestId("profile-edit-form")).not.toBeInTheDocument();
  });

  it("[AC-019] shows no post edit control when viewing another user's profile", async () => {
    vi.spyOn(api, "GET").mockImplementation(((path: string) => {
      if (path === "/users/{username}") {
        return Promise.resolve({
          data: { username: "someone.else", displayName: "Someone Else", bio: "Their bio." },
          error: undefined,
          response: { status: 200 } as Response,
        });
      }
      if (path === "/auth/me") {
        return Promise.resolve({
          data: { id: "1", email: "teodora@example.com", role: "user", username: "teodora.ilic" },
          error: undefined,
          response: { status: 200 } as Response,
        });
      }
      return Promise.resolve({
        data: [
          {
            id: "9",
            content: "Their thought",
            createdAt: "2026-12-02T07:18:00",
            likeCount: 0,
            replyCount: 0,
            repostCount: 0,
          },
        ],
        error: undefined,
        response: { status: 200 } as Response,
      });
    }) as never);

    renderScreen("someone.else");

    expect(await screen.findByTestId("profile-post")).toHaveTextContent("Their thought");
    expect(screen.queryByTestId("profile-post-edit-button")).not.toBeInTheDocument();
  });

  it("[AC-018] lets the owner edit their own post and shows the updated text and edited marker", async () => {
    mockOwnerProfile();
    vi.spyOn(api, "GET").mockImplementation(((path: string) => {
      if (path === "/users/{username}") {
        return Promise.resolve({
          data: { username: "teodora.ilic", displayName: "Teodora Ilić", bio: "Original bio." },
          error: undefined,
          response: { status: 200 } as Response,
        });
      }
      if (path === "/auth/me") {
        return Promise.resolve({
          data: { id: "1", email: "teodora@example.com", role: "user", username: "teodora.ilic" },
          error: undefined,
          response: { status: 200 } as Response,
        });
      }
      return Promise.resolve({
        data: [
          {
            id: "9",
            authorId: "1",
            content: "Original thought",
            createdAt: "2026-12-02T07:18:00",
            likeCount: 0,
            replyCount: 0,
            repostCount: 0,
          },
        ],
        error: undefined,
        response: { status: 200 } as Response,
      });
    }) as never);
    vi.spyOn(api, "PATCH").mockResolvedValue({
      data: {
        id: "9",
        authorId: "1",
        authorUsername: "teodora.ilic",
        content: "Edited thought",
        replyCount: 0,
        likeCount: 0,
        repostCount: 0,
        createdAt: "2026-12-02T07:18:00",
        edited: true,
      },
      error: undefined,
      response: { status: 200 } as Response,
    } as never);

    const user = userEvent.setup();
    renderScreen("teodora.ilic");

    const editButton = await screen.findByTestId("profile-post-edit-button");
    await user.click(editButton);

    const textarea = screen.getByTestId("profile-post-edit-textarea");
    await user.clear(textarea);
    await user.type(textarea, "Edited thought");

    await user.click(screen.getByTestId("profile-post-save-button"));

    await waitFor(() => {
      expect(screen.getByTestId("profile-post-content")).toHaveTextContent("Edited thought");
    });
    expect(screen.getByTestId("profile-post-edited")).toHaveTextContent("Edited");
  });

  it("[AC-020] lets the author delete their own post after confirming, removing it from the list", async () => {
    vi.spyOn(api, "GET").mockImplementation(((path: string) => {
      if (path === "/users/{username}") {
        return Promise.resolve({
          data: { username: "teodora.ilic", displayName: "Teodora Ilić", bio: "Original bio." },
          error: undefined,
          response: { status: 200 } as Response,
        });
      }
      if (path === "/auth/me") {
        return Promise.resolve({
          data: { id: "1", email: "teodora@example.com", role: "user", username: "teodora.ilic" },
          error: undefined,
          response: { status: 200 } as Response,
        });
      }
      return Promise.resolve({
        data: [
          {
            id: "9",
            authorId: "1",
            content: "A thought to delete",
            createdAt: "2026-12-02T07:18:00",
            likeCount: 0,
            replyCount: 0,
            repostCount: 0,
          },
        ],
        error: undefined,
        response: { status: 200 } as Response,
      });
    }) as never);
    vi.spyOn(api, "DELETE").mockResolvedValue({
      data: undefined,
      error: undefined,
      response: { status: 204 } as Response,
    } as never);

    const user = userEvent.setup();
    renderScreen("teodora.ilic");

    expect(await screen.findByTestId("profile-post")).toHaveTextContent("A thought to delete");

    await user.click(screen.getByTestId("profile-post-delete-button"));
    expect(screen.getByTestId("profile-post-delete-confirm")).toBeInTheDocument();

    await user.click(screen.getByTestId("profile-post-delete-confirm-button"));

    await waitFor(() => {
      expect(screen.queryByTestId("profile-post")).not.toBeInTheDocument();
    });
    expect(api.DELETE).toHaveBeenCalledWith(
      "/posts/{post_id}",
      expect.objectContaining({ params: { path: { post_id: "9" } } }),
    );
  });

  it("[AC-021] offers no delete control when viewing a post authored by someone else", async () => {
    vi.spyOn(api, "GET").mockImplementation(((path: string) => {
      if (path === "/users/{username}") {
        return Promise.resolve({
          data: { username: "someone.else", displayName: "Someone Else", bio: "Their bio." },
          error: undefined,
          response: { status: 200 } as Response,
        });
      }
      if (path === "/auth/me") {
        return Promise.resolve({
          data: { id: "1", email: "teodora@example.com", role: "user", username: "teodora.ilic" },
          error: undefined,
          response: { status: 200 } as Response,
        });
      }
      return Promise.resolve({
        data: [
          {
            id: "9",
            authorId: "2",
            content: "Their thought",
            createdAt: "2026-12-02T07:18:00",
            likeCount: 0,
            replyCount: 0,
            repostCount: 0,
          },
        ],
        error: undefined,
        response: { status: 200 } as Response,
      });
    }) as never);

    renderScreen("someone.else");

    expect(await screen.findByTestId("profile-post")).toHaveTextContent("Their thought");
    expect(screen.queryByTestId("profile-post-delete-button")).not.toBeInTheDocument();
  });

  it("[AC-033] offers no follow control when viewing my own profile", async () => {
    mockOwnerProfile();

    renderScreen("teodora.ilic");

    expect(await screen.findByTestId("profile-username")).toHaveTextContent("@teodora.ilic");
    expect(screen.queryByTestId("profile-follow-button")).not.toBeInTheDocument();
  });

  it("[AC-031] follows another user and shows the unfollow option afterwards", async () => {
    mockOtherUserProfile();
    vi.spyOn(api, "POST").mockResolvedValue({
      data: { username: "someone.else", following: true },
      error: undefined,
      response: { status: 200 } as Response,
    } as never);

    const user = userEvent.setup();
    renderScreen("someone.else");

    const followButton = await screen.findByTestId("profile-follow-button");
    expect(followButton).toHaveTextContent("Follow");

    await user.click(followButton);

    await waitFor(() => {
      expect(screen.getByTestId("profile-follow-button")).toHaveTextContent("Unfollow");
    });
    expect(api.POST).toHaveBeenCalledWith(
      "/follows/{username}",
      expect.objectContaining({ params: { path: { username: "someone.else" } } }),
    );
  });

  it("[AC-032] unfollows a followed user and shows the follow option afterwards", async () => {
    mockOtherUserProfile();
    vi.spyOn(api, "POST").mockResolvedValue({
      data: { username: "someone.else", following: true },
      error: undefined,
      response: { status: 200 } as Response,
    } as never);
    vi.spyOn(api, "DELETE").mockResolvedValue({
      data: { username: "someone.else", following: false },
      error: undefined,
      response: { status: 200 } as Response,
    } as never);

    const user = userEvent.setup();
    renderScreen("someone.else");

    const followButton = await screen.findByTestId("profile-follow-button");
    await user.click(followButton);

    await waitFor(() => {
      expect(screen.getByTestId("profile-follow-button")).toHaveTextContent("Unfollow");
    });

    await user.click(screen.getByTestId("profile-follow-button"));

    await waitFor(() => {
      expect(screen.getByTestId("profile-follow-button")).toHaveTextContent("Follow");
    });
    expect(api.DELETE).toHaveBeenCalledWith(
      "/follows/{username}",
      expect.objectContaining({ params: { path: { username: "someone.else" } } }),
    );
  });
});
