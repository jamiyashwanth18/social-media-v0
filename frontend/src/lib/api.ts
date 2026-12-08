/// <reference types="vite/client" />
// Without the reference above, `import.meta.env` is not typed and `tsc --noEmit` fails.
//
// Where the API lives and who is calling it. The calls themselves go through the
// generated client in src/api/client.ts (`npm run gen:api`), never through fetch here.
//
import { api } from "@/api/client";
import type { components } from "@/api/schema";

type PostOut = components["schemas"]["PostOut"];
type PostLikeOut = components["schemas"]["PostLikeOut"];
type ReplyOut = components["schemas"]["ReplyOut"];

// POST /posts (AC-014, AC-015, AC-016): create a text post. Propagates the server's
// error message (empty/whitespace or over the character limit) to the caller.
export async function createPost(content: string): Promise<PostOut> {
  const { data, error } = await api.POST("/posts", {
    body: { content },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not publish this post.";
    throw new Error(message);
  }
  return data as PostOut;
}
//
// PATCH /posts/{id} (AC-018): author-only edit of a post's text. Marks the post as
// edited. Returns the updated post as the server sees it.
export async function editPost(id: string, text: string): Promise<PostOut> {
  const { data, error } = await api.PATCH("/posts/{post_id}", {
    params: { path: { post_id: id } },
    body: { text },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not save this edit.";
    throw new Error(message);
  }
  return data as PostOut;
}

// DELETE /posts/{id} (AC-020, AC-021, NFR-004): author-only delete of a post. Removes
// it from the author's profile and all feeds.
export async function deletePost(id: string): Promise<void> {
  const { error } = await api.DELETE("/posts/{post_id}", {
    params: { path: { post_id: id } },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not delete this post.";
    throw new Error(message);
  }
}

// POST /posts/{id}/like (AC-034, AC-036): the signed-in user likes a post. Idempotent:
// liking an already-liked post never double-counts, so the response always reflects
// the post's current like count and whether the signed-in user likes it.
export async function likePost(id: string): Promise<PostLikeOut> {
  const { data, error } = await api.POST("/posts/{post_id}/like", {
    params: { path: { post_id: id } },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not like this post.";
    throw new Error(message);
  }
  return data as PostLikeOut;
}

// DELETE /posts/{id}/like (AC-035): the signed-in user removes their own like.
export async function unlikePost(id: string): Promise<PostLikeOut> {
  const { data, error } = await api.DELETE("/posts/{post_id}/like", {
    params: { path: { post_id: id } },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not remove your like.";
    throw new Error(message);
  }
  return data as PostLikeOut;
}

// GET /feed/explore (AC-025, AC-026): recent public posts site-wide, newest first,
// excluding posts that were removed or whose author's account was deleted.
export async function getExploreFeed(): Promise<PostOut[]> {
  const { data, error } = await api.GET("/feed/explore");
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not load the explore feed.";
    throw new Error(message);
  }
  return (data as { posts: PostOut[] }).posts;
}

// GET /feed/following (AC-027, AC-028): posts from the people the signed-in user
// follows, newest first. An empty list is the empty state (AC-028).
export async function getFollowingFeed(): Promise<PostOut[]> {
  const { data, error } = await api.GET("/feed/following");
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not load your following feed.";
    throw new Error(message);
  }
  return (data as { posts: PostOut[] }).posts;
}

// GET /hashtags/{tag}/posts (AC-024): public posts containing a hashtag, newest first.
export async function getHashtagPosts(tag: string): Promise<PostOut[]> {
  const { data, error } = await api.GET("/hashtags/{tag}/posts", {
    params: { path: { tag } },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not load this hashtag.";
    throw new Error(message);
  }
  return (data as { posts: PostOut[] }).posts;
}

// POST /follows/{username} (AC-031, AC-033): the signed-in user follows another
// account; rejected by the server when it is the signed-in user's own account.
export async function followUser(username: string): Promise<void> {
  const { error } = await api.POST("/follows/{username}", {
    params: { path: { username } },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not follow this user.";
    throw new Error(message);
  }
}

// DELETE /follows/{username} (AC-032): the signed-in user unfollows an account they
// were following; their posts then leave the signed-in user's following feed.
export async function unfollowUser(username: string): Promise<void> {
  const { error } = await api.DELETE("/follows/{username}", {
    params: { path: { username } },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not unfollow this user.";
    throw new Error(message);
  }
}

// GET /posts/{id}/replies (AC-038): a post's replies, reverse-chronological, each
// with its author and timestamp.
export async function getReplies(postId: string): Promise<ReplyOut[]> {
  const { data, error } = await api.GET("/posts/{post_id}/replies", {
    params: { path: { post_id: postId } },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not load replies.";
    throw new Error(message);
  }
  return (data as { replies: ReplyOut[] }).replies;
}

// POST /posts/{id}/replies (AC-037): reply to a post with text within the
// ~500-character limit. Increases the parent post's reply count.
export async function createReply(postId: string, text: string): Promise<ReplyOut> {
  const { data, error } = await api.POST("/posts/{post_id}/replies", {
    params: { path: { post_id: postId } },
    body: { text },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not publish this reply.";
    throw new Error(message);
  }
  return data as ReplyOut;
}

// DELETE /replies/{id} (AC-039): author-only delete of a reply. Decreases the
// parent post's reply count.
export async function deleteReply(replyId: string): Promise<void> {
  const { error } = await api.DELETE("/replies/{reply_id}", {
    params: { path: { reply_id: replyId } },
  });
  if (error) {
    const message =
      typeof error === "object" && error !== null && "detail" in error
        ? String((error as { detail?: unknown }).detail)
        : "Could not delete this reply.";
    throw new Error(message);
  }
}

// Set at build time: the platform bakes the deployed API URL into the frontend build.
// The fallback is the local backend so a bare `npm run dev` still points somewhere real.
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

// The shared bearer the deployed API expects (its SECRET_KEY): the project id, not a
// secret. The platform bakes the same value into both sides at deploy time, so
// authenticated calls work out of the box.
export const API_PROJECT_ID: string = import.meta.env.VITE_API_PROJECT_ID ?? "";

// The frontend and the API are on different origins once deployed, so sign-in cannot rely
// on a cookie coming back. `/auth/login` returns its token in the response body: the screen
// that signs in calls `setSessionToken` with it, and the client sends it as the bearer on
// every later call, ahead of the shared bearer. Guarded for a server render, where there
// is no `localStorage`.
const SESSION_TOKEN_KEY = "session_token";

export function getSessionToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(SESSION_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setSessionToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SESSION_TOKEN_KEY, token);
  } catch {
    // Storage unavailable (private mode, quota): the session just won't persist.
  }
}

export function clearSessionToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_TOKEN_KEY);
  } catch {
    // Nothing to clear if storage was never reachable.
  }
}

// Whether a session token is on hand at all (AC-007/AC-008): a cheap, synchronous
// check an account-only page can make before it even asks the server whether the
// token still works. Not a guarantee the token is still valid — a token can also
// be rejected later by the server once it has expired.
export function hasSessionToken(): boolean {
  return Boolean(getSessionToken());
}
