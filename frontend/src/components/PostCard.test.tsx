import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { PostCard, type PostCardData } from "./PostCard";

function renderCard(post: PostCardData, currentUserId?: string | null, handlers = {}) {
  return render(
    <MemoryRouter>
      <PostCard post={post} currentUserId={currentUserId} {...handlers} />
    </MemoryRouter>,
  );
}

const basePost: PostCardData = {
  id: "p-1",
  author: { id: "u-1", username: "author_one", displayName: "Author One" },
  content: "Hello from the post card",
  createdAt: "2026-12-02T10:00:00Z",
  likeCount: 7,
  replyCount: 3,
  edited: false,
};

describe("PostCard", () => {
  it("[AC-029] shows author display name, username, timestamp, text, like count and reply count", () => {
    renderCard(basePost);

    expect(screen.getByTestId("post-card-display-name")).toHaveTextContent("Author One");
    expect(screen.getByTestId("post-card-username")).toHaveTextContent("@author_one");
    expect(screen.getByTestId("post-card-timestamp")).not.toBeEmptyDOMElement();
    expect(screen.getByTestId("post-card-content")).toHaveTextContent("Hello from the post card");
    expect(screen.getByTestId("post-card-like-count")).toHaveTextContent("7");
    expect(screen.getByTestId("post-card-reply-count")).toHaveTextContent("3");
  });

  it("[AC-030] shows no edited marker when the post has not been edited", () => {
    renderCard(basePost);
    expect(screen.queryByTestId("post-card-edited")).not.toBeInTheDocument();
  });

  it("[AC-030] clearly marks the post as edited when it has been edited since publishing", () => {
    renderCard({ ...basePost, edited: true });
    expect(screen.getByTestId("post-card-edited")).toHaveTextContent("Edited");
  });

  it("[AC-029] offers no edit or delete controls when the viewer is not the author", () => {
    renderCard(basePost, "someone-else");
    expect(screen.queryByTestId("post-card-owner-controls")).not.toBeInTheDocument();
  });

  it("[AC-029] offers edit and delete controls when the viewer is the author", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    renderCard(basePost, "u-1", { onEdit, onDelete });

    fireEvent.click(screen.getByTestId("post-card-edit-button"));
    expect(onEdit).toHaveBeenCalledWith(basePost);

    fireEvent.click(screen.getByTestId("post-card-delete-button"));
    expect(onDelete).toHaveBeenCalledWith(basePost);
  });
});
