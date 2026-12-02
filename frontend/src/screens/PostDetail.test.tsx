import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import Screen from "./PostDetail";

function mockMe(id: string) {
  vi.spyOn(api, "GET").mockResolvedValue({
    data: { id, email: "me@example.com", role: "user" },
    error: undefined,
    response: { status: 200 } as Response,
  } as never);
}

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/post"]}>
      <Screen />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("PostDetail screen", () => {
  it("[AC-019] shows no edit control when the viewer is not the post's author", async () => {
    mockMe("someone-else");

    renderScreen();

    await waitFor(() => {
      expect(screen.queryByTestId("post-edit-button")).not.toBeInTheDocument();
    });
  });

  it("[AC-018] shows the edit control for the post's author", async () => {
    mockMe("u-1");

    renderScreen();

    await waitFor(() => {
      expect(screen.getByTestId("post-edit-button")).toBeInTheDocument();
    });
  });

  it("[AC-018] saves an edit and shows the updated text with an edited marker", async () => {
    mockMe("u-1");
    vi.spyOn(api, "PATCH").mockResolvedValue({
      data: {
        id: "4821",
        authorId: "u-1",
        authorUsername: "maren.holt",
        content: "Updated thought text.",
        replyCount: 5,
        likeCount: 142,
        repostCount: 0,
        createdAt: "2026-12-02T09:12:00",
        edited: true,
      },
      error: undefined,
      response: { status: 200 } as Response,
    } as never);

    const user = userEvent.setup();
    renderScreen();

    const editButton = await screen.findByTestId("post-edit-button");
    await user.click(editButton);

    const textarea = screen.getByTestId("post-edit-textarea");
    await user.clear(textarea);
    await user.type(textarea, "Updated thought text.");

    await user.click(screen.getByTestId("post-edit-save"));

    await waitFor(() => {
      expect(screen.getByTestId("post-text")).toHaveTextContent("Updated thought text.");
    });
    expect(screen.getByTestId("post-edited-marker")).toBeInTheDocument();
  });
});
