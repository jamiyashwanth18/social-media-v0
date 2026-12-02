// Reusable post display card (AC-029, AC-030): shows the author's display name and
// username, the post timestamp, the post text, the current like count and reply
// count, and clearly marks a post as edited when it has been edited since
// publishing. Edit/delete controls are shown only to the post's own author
// (NFR-004).
import React from "react";

import { Button } from "@/lib/ui";
import { PostText } from "@/lib/postText";

export type PostCardAuthor = {
  id?: string | null;
  username: string;
  displayName?: string | null;
};

export type PostCardData = {
  id: string;
  author: PostCardAuthor;
  content: string;
  createdAt: string;
  likeCount: number;
  replyCount: number;
  edited?: boolean;
};

export type PostCardProps = {
  post: PostCardData;
  currentUserId?: string | null;
  onEdit?: (post: PostCardData) => void;
  onDelete?: (post: PostCardData) => void;
};

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function PostCard({
  post,
  currentUserId,
  onEdit,
  onDelete,
}: PostCardProps): React.ReactElement {
  const isOwner = Boolean(currentUserId) && post.author.id === currentUserId;
  const displayName = post.author.displayName || post.author.username;

  return (
    <div data-testid="post-card">
      <div>
        <span data-testid="post-card-display-name">{displayName}</span>{" "}
        <span data-testid="post-card-username">@{post.author.username}</span>
      </div>
      <div data-testid="post-card-timestamp">{formatTimestamp(post.createdAt)}</div>
      {post.edited ? <span data-testid="post-card-edited">{"Edited"}</span> : null}
      <p data-testid="post-card-content">
        <PostText text={post.content} />
      </p>
      <div>
        <span data-testid="post-card-like-count">{post.likeCount}</span>
        <span data-testid="post-card-reply-count">{post.replyCount}</span>
      </div>
      {isOwner ? (
        <div data-testid="post-card-owner-controls">
          <Button type="button" data-testid="post-card-edit-button" onClick={() => onEdit?.(post)}>
            {"Edit"}
          </Button>
          <Button
            type="button"
            data-testid="post-card-delete-button"
            onClick={() => onDelete?.(post)}
          >
            {"Delete"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export default PostCard;
