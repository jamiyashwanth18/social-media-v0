// Reply list and composer for a post (US-015): shows a post's replies in
// reverse-chronological order with each reply's author and timestamp (AC-038), lets a
// signed-in user submit a reply within the ~500-character limit, saving it, showing it
// under the post and increasing the parent post's reply count (AC-037), and lets the
// author of a reply delete it, removing it from the list and decreasing the parent
// post's reply count (AC-039).
import React from "react";

import { Button, Textarea } from "@/lib/ui";
import { PostText } from "@/lib/postText";
import { createReply, deleteReply, getReplies } from "@/lib/api";
import type { components } from "@/api/schema";

type ReplyOut = components["schemas"]["ReplyOut"];

export const REPLY_MAX_LENGTH = 500;

export type ReplyListProps = {
  postId: string;
  currentUserId?: string | null;
  onReplyCountChange?: (count: number) => void;
};

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function ReplyList({
  postId,
  currentUserId,
  onReplyCountChange,
}: ReplyListProps): React.ReactElement {
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [replies, setReplies] = React.useState<ReplyOut[]>([]);

  const [draft, setDraft] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  const onReplyCountChangeRef = React.useRef(onReplyCountChange);
  React.useEffect(() => {
    onReplyCountChangeRef.current = onReplyCountChange;
  }, [onReplyCountChange]);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    getReplies(postId)
      .then((data) => {
        if (cancelled) return;
        setReplies(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : "Could not load replies.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [postId]);

  // Notifies the parent of the current reply count after this component has committed
  // its own state, never from inside another component's render.
  React.useEffect(() => {
    if (!loading) onReplyCountChangeRef.current?.(replies.length);
  }, [replies.length, loading]);

  const over = draft.length - REPLY_MAX_LENGTH;

  const submitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) {
      setSubmitError("A reply needs words — spaces alone won't post.");
      return;
    }
    if (over > 0) {
      setSubmitError(`That reply is ${over} characters over the 500 limit.`);
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    createReply(postId, draft.trim())
      .then((created) => {
        setReplies((rs) => [created, ...rs]);
        setDraft("");
        setSubmitting(false);
      })
      .catch((err) => {
        setSubmitError(err instanceof Error ? err.message : "Could not publish this reply.");
        setSubmitting(false);
      });
  };

  const removeReply = (id: string) => {
    setDeleteError(null);
    setDeletingId(id);
    deleteReply(id)
      .then(() => {
        setReplies((rs) => rs.filter((r) => r.id !== id));
        setDeletingId(null);
      })
      .catch((err) => {
        setDeleteError(err instanceof Error ? err.message : "Could not delete this reply.");
        setDeletingId(null);
      });
  };

  return (
    <div data-testid="reply-list">
      <form onSubmit={submitReply} data-testid="reply-composer-form">
        <Textarea
          data-testid="reply-composer-textarea"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          placeholder="Write a reply"
        />
        <span data-testid="reply-composer-count">
          {over > 0 ? `${over} over the limit` : `${draft.length} / ${REPLY_MAX_LENGTH}`}
        </span>
        {submitError ? (
          <p role="alert" data-testid="reply-composer-error">
            {submitError}
          </p>
        ) : null}
        <Button
          type="submit"
          data-testid="reply-composer-submit"
          disabled={submitting || !draft.trim() || over > 0}
        >
          {submitting ? "Publishing…" : "Publish reply"}
        </Button>
      </form>

      {loading ? (
        <p data-testid="reply-list-loading">Loading replies…</p>
      ) : loadError ? (
        <p role="alert" data-testid="reply-list-error">
          {loadError}
        </p>
      ) : replies.length === 0 ? (
        <p data-testid="reply-list-empty">No replies yet.</p>
      ) : (
        <ol data-testid="reply-list-items">
          {replies.map((reply) => {
            const isOwner = Boolean(currentUserId) && reply.authorId === currentUserId;
            return (
              <li key={reply.id} data-testid="reply-item">
                <span data-testid="reply-item-author">{reply.authorUsername}</span>{" "}
                <span data-testid="reply-item-timestamp">{formatTimestamp(reply.createdAt)}</span>
                <p data-testid="reply-item-content">
                  <PostText text={reply.content} />
                </p>
                {isOwner ? (
                  <Button
                    type="button"
                    data-testid="reply-item-delete-button"
                    disabled={deletingId === reply.id}
                    onClick={() => removeReply(reply.id)}
                  >
                    {deletingId === reply.id ? "Deleting…" : "Delete reply"}
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
      {deleteError ? (
        <p role="alert" data-testid="reply-delete-error">
          {deleteError}
        </p>
      ) : null}
    </div>
  );
}

export default ReplyList;
