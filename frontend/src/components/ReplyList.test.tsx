import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ReplyList, type ReplyListProps } from "./ReplyList";
import { createReply, deleteReply, getReplies } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  getReplies: vi.fn(),
  createReply: vi.fn(),
  deleteReply: vi.fn(),
}));

function renderList(props: ReplyListProps) {
  return render(
    <MemoryRouter>
      <ReplyList {...props} />
    </MemoryRouter>,
  );
}

const olderReply = {
  id: "r-1",
  postId: "p-1",
  authorId: "u-2",
  authorUsername: "ines.farrow",
  content: "First reply here.",
  createdAt: "2026-12-02T09:00:00Z",
};

const newerReply = {
  id: "r-2",
  postId: "p-1",
  authorId: "u-1",
  authorUsername: "maren.holt",
  content: "A newer reply.",
  createdAt: "2026-12-02T10:00:00Z",
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("ReplyList", () => {
  it("shows a loading state while replies are being fetched", () => {
    vi.mocked(getReplies).mockReturnValue(new Promise(() => {}));

    renderList({ postId: "p-1", currentUserId: "u-1" });

    expect(screen.getByTestId("reply-list-loading")).toBeInTheDocument();
  });

  it("[AC-038] shows an empty state when the post has no replies", async () => {
    vi.mocked(getReplies).mockResolvedValue([]);

    renderList({ postId: "p-1", currentUserId: "u-1" });

    await waitFor(() => {
      expect(screen.getByTestId("reply-list-empty")).toBeInTheDocument();
    });
  });

  it("shows an error state when replies fail to load", async () => {
    vi.mocked(getReplies).mockRejectedValue(new Error("Could not load replies."));

    renderList({ postId: "p-1", currentUserId: "u-1" });

    await waitFor(() => {
      expect(screen.getByTestId("reply-list-error")).toHaveTextContent("Could not load replies.");
    });
  });

  it("[AC-038] shows replies in reverse-chronological order with author and timestamp", async () => {
    vi.mocked(getReplies).mockResolvedValue([newerReply, olderReply]);

    renderList({ postId: "p-1", currentUserId: "u-1" });

    const items = await screen.findAllByTestId("reply-item");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("maren.holt");
    expect(items[0]).toHaveTextContent("A newer reply.");
    expect(items[1]).toHaveTextContent("ines.farrow");
    expect(items[1]).toHaveTextContent("First reply here.");
  });

  it("[AC-037] submits a reply within the limit, shows it under the post and increases the reply count", async () => {
    vi.mocked(getReplies).mockResolvedValue([olderReply]);
    vi.mocked(createReply).mockResolvedValue(newerReply);
    const onReplyCountChange = vi.fn();

    const user = userEvent.setup();
    renderList({ postId: "p-1", currentUserId: "u-1", onReplyCountChange });

    await screen.findByTestId("reply-item");
    onReplyCountChange.mockClear();

    await user.type(screen.getByTestId("reply-composer-textarea"), "A newer reply.");
    await user.click(screen.getByTestId("reply-composer-submit"));

    await waitFor(() => {
      expect(screen.getAllByTestId("reply-item")).toHaveLength(2);
    });
    expect(createReply).toHaveBeenCalledWith("p-1", "A newer reply.");
    expect(onReplyCountChange).toHaveBeenCalledWith(2);
    expect(screen.getByTestId("reply-composer-textarea")).toHaveValue("");
  });

  it("[AC-037] rejects a reply over the 500-character limit without calling the API", async () => {
    vi.mocked(getReplies).mockResolvedValue([]);

    const user = userEvent.setup();
    renderList({ postId: "p-1", currentUserId: "u-1" });

    await waitFor(() => {
      expect(screen.getByTestId("reply-list-empty")).toBeInTheDocument();
    });

    const textarea = screen.getByTestId("reply-composer-textarea");
    await user.type(textarea, "a".repeat(501));

    expect(screen.getByTestId("reply-composer-submit")).toBeDisabled();
    expect(createReply).not.toHaveBeenCalled();
  });

  it("[AC-037] shows an error and keeps the draft when the reply cannot be published", async () => {
    vi.mocked(getReplies).mockResolvedValue([]);
    vi.mocked(createReply).mockRejectedValue(new Error("Could not publish this reply."));

    const user = userEvent.setup();
    renderList({ postId: "p-1", currentUserId: "u-1" });

    await waitFor(() => {
      expect(screen.getByTestId("reply-list-empty")).toBeInTheDocument();
    });

    await user.type(screen.getByTestId("reply-composer-textarea"), "Hello there");
    await user.click(screen.getByTestId("reply-composer-submit"));

    await waitFor(() => {
      expect(screen.getByTestId("reply-composer-error")).toHaveTextContent(
        "Could not publish this reply.",
      );
    });
    expect(screen.getByTestId("reply-composer-textarea")).toHaveValue("Hello there");
  });

  it("[AC-039] offers no delete control on a reply authored by someone else", async () => {
    vi.mocked(getReplies).mockResolvedValue([olderReply]);

    renderList({ postId: "p-1", currentUserId: "u-1" });

    await screen.findByTestId("reply-item");
    expect(screen.queryByTestId("reply-item-delete-button")).not.toBeInTheDocument();
  });

  it("[AC-039] deletes an authored reply, removing it from the list and decreasing the reply count", async () => {
    vi.mocked(getReplies).mockResolvedValue([newerReply, olderReply]);
    vi.mocked(deleteReply).mockResolvedValue(undefined);
    const onReplyCountChange = vi.fn();

    const user = userEvent.setup();
    renderList({ postId: "p-1", currentUserId: "u-1", onReplyCountChange });

    await screen.findAllByTestId("reply-item");
    onReplyCountChange.mockClear();

    await user.click(screen.getByTestId("reply-item-delete-button"));

    await waitFor(() => {
      expect(screen.getAllByTestId("reply-item")).toHaveLength(1);
    });
    expect(deleteReply).toHaveBeenCalledWith("r-2");
    expect(onReplyCountChange).toHaveBeenCalledWith(1);
    expect(screen.queryByText("A newer reply.")).not.toBeInTheDocument();
  });

  it("[AC-039] shows an error and keeps the reply when the delete fails", async () => {
    vi.mocked(getReplies).mockResolvedValue([newerReply]);
    vi.mocked(deleteReply).mockRejectedValue(new Error("Could not delete this reply."));

    const user = userEvent.setup();
    renderList({ postId: "p-1", currentUserId: "u-1" });

    await screen.findByTestId("reply-item");
    await user.click(screen.getByTestId("reply-item-delete-button"));

    await waitFor(() => {
      expect(screen.getByTestId("reply-delete-error")).toHaveTextContent(
        "Could not delete this reply.",
      );
    });
    expect(screen.getByTestId("reply-item")).toBeInTheDocument();
  });
});
