// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { deletePost, editPost } from "@/lib/api";

const { Button, Textarea, Label, Badge, Table, THead, TBody, TR, TH, TD, Avatar, Empty } = UI;

const {
  Plus,
  Check,
  X,
  ChevronRight,
  User,
  Home,
  FileText,
  Clock,
  Trash,
  Edit,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
} = Icons;

const LIMIT = 500;

const CURRENT_USER = { id: "u-1", username: "maren.holt", display_name: "Maren Holt" };

const INITIAL_POST = {
  id: "4821",
  author: { id: "u-1", username: "maren.holt", display_name: "Maren Holt" },
  text: "Shipping notes, week 48: we cut the compose box down to plain text only — no images, no polls, no link cards. Replies per post went up 18% in nine days. People write more when there is nothing left to decorate.\n\nFull write-up: https://fieldnotes.thoughtline.co/plain-text-only — and yes, @dev.okonkwo called this in March. #buildinpublic #plaintext",
  created_at: "2 Dec 2026 · 09:12",
  updated_at: "2 Dec 2026 · 09:26",
  is_edited: true,
  likes: 142,
  liked: false,
};

const INITIAL_REPLIES = [
  {
    id: "r-105",
    seq: 5,
    author: { display_name: "Ines Farrow", username: "ines.farrow" },
    created_at: "2 Dec 2026 · 11:04",
    text: "The 500-character ceiling is doing most of the work here, not the lack of images. Long enough for an argument, short enough that nobody writes an essay in a reply box. #plaintext",
    mine: false,
  },
  {
    id: "r-104",
    seq: 4,
    author: CURRENT_USER,
    created_at: "2 Dec 2026 · 10:58",
    text: "Flat, deliberately. One level of replies, newest first. Threads-of-threads is how a timeline rots — you end up reading a tree instead of a conversation.",
    mine: true,
  },
  {
    id: "r-103",
    seq: 3,
    author: { display_name: "Dev Okonkwo", username: "dev.okonkwo" },
    created_at: "2 Dec 2026 · 10:41",
    text: "Called it — though I said February, so round it down. Question: does the reply count on a post include replies to replies, or is it flat? @maren.holt",
    mine: false,
  },
  {
    id: "r-102",
    seq: 2,
    author: { display_name: "Priya Raghunathan", username: "priya.rgh" },
    created_at: "2 Dec 2026 · 09:47",
    text: "18% is a nine-day number on one cohort. Ask me again at week 52 and I'll believe it. Still, the write-up is worth the ten minutes.",
    mine: false,
  },
  {
    id: "r-101",
    seq: 1,
    author: { display_name: "Tobias Lund", username: "tobias.lund" },
    created_at: "2 Dec 2026 · 09:31",
    text: "We ran the same experiment on an internal board in 2024 and saw the opposite. Difference was we kept link previews. Those are the decoration, not the photos.",
    mine: false,
  },
];

const CLOCK = [
  "2 Dec 2026 · 14:12",
  "2 Dec 2026 · 14:19",
  "2 Dec 2026 · 14:26",
  "2 Dec 2026 · 14:34",
  "2 Dec 2026 · 14:41",
];

const SYNC_CLOCK = ["14:02", "14:16", "14:33", "14:47"];

const TOKEN = /(https?:\/\/[^\s]+|@[A-Za-z0-9._]+|#[A-Za-z0-9_]+)/g;

const withAlpha = (hex, alpha) => {
  const h = String(hex).replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

const RichText = ({ text }) => {
  const blocks = String(text).split("\n");
  return (
    <>
      {blocks.map((block, bi) => (
        <p key={bi} className={bi === 0 ? "" : "mt-3"}>
          {block.split(TOKEN).map((part, i) => {
            if (!part) return null;
            if (/^https?:\/\//.test(part)) {
              return (
                <a
                  key={i}
                  href={part}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ob-link ob-f align-baseline"
                  style={{ color: brand.primaryColor }}
                >
                  {part.replace(/^https?:\/\//, "")}
                </a>
              );
            }
            if (part[0] === "@") {
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => navigate("profile")}
                  className="ob-link ob-f align-baseline"
                  style={{ color: brand.primaryColor }}
                >
                  {part}
                </button>
              );
            }
            if (part[0] === "#") {
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => navigate("hashtag")}
                  className="ob-link ob-f align-baseline"
                  style={{ color: brand.primaryColor }}
                >
                  {part}
                </button>
              );
            }
            return <React.Fragment key={i}>{part}</React.Fragment>;
          })}
        </p>
      ))}
    </>
  );
};

export default function Screen() {
  const navigate = useNavigate();
  const ink = brand.primaryColor;
  const paper = brand.backgroundColor;
  const muted = brand.neutralColor;
  const accent = brand.accentColor;
  const hair = withAlpha(ink, 0.14);
  const rule2 = `2px solid ${ink}`;

  const [loading, setLoading] = React.useState(true);
  const [post, setPost] = React.useState(INITIAL_POST);
  const [currentUserId, setCurrentUserId] = React.useState(null);
  const [replies, setReplies] = React.useState(INITIAL_REPLIES);
  const [deleted, setDeleted] = React.useState(false);

  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(INITIAL_POST.text);
  const [editError, setEditError] = React.useState(null);
  const [saving, setSaving] = React.useState(false);

  const [replyDraft, setReplyDraft] = React.useState("");
  const [replyError, setReplyError] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);

  const [confirmPost, setConfirmPost] = React.useState(false);
  const [confirmReply, setConfirmReply] = React.useState(null);
  const [deleting, setDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState(null);

  const [status, setStatus] = React.useState("");
  const [syncAt, setSyncAt] = React.useState(SYNC_CLOCK[0]);
  const [syncing, setSyncing] = React.useState(false);
  const [syncNote, setSyncNote] = React.useState(null);

  const timers = React.useRef([]);
  const replyRef = React.useRef(null);
  const editRef = React.useRef(null);
  const deleteBtnRef = React.useRef(null);
  const cancelDeleteRef = React.useRef(null);
  const dialogRef = React.useRef(null);
  const clockIndex = React.useRef(0);
  const syncIndex = React.useRef(0);

  const later = React.useCallback((fn, ms) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
    return t;
  }, []);

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 620);
    timers.current.push(t);
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    api.GET("/auth/me").then((result) => {
      if (cancelled) return;
      const me = result && result.data ? result.data : null;
      setCurrentUserId(me ? me.id : null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    if (confirmPost && cancelDeleteRef.current) cancelDeleteRef.current.focus();
  }, [confirmPost]);

  React.useEffect(() => {
    if (editing && editRef.current) {
      editRef.current.focus();
      const v = editRef.current.value;
      editRef.current.setSelectionRange(v.length, v.length);
    }
  }, [editing]);

  const closeDialog = () => {
    setConfirmPost(false);
    if (deleteBtnRef.current) deleteBtnRef.current.focus();
  };

  const onDialogKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeDialog();
      return;
    }
    if (e.key === "Tab" && dialogRef.current) {
      const nodes = dialogRef.current.querySelectorAll("button");
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const toggleLike = () => {
    setPost((p) => ({ ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }));
    setStatus(post.liked ? "Like removed." : "Post liked.");
  };

  const startEdit = () => {
    setDraft(post.text);
    setEditError(null);
    setEditing(true);
    setStatus("");
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!draft.trim()) {
      setEditError("A thought can't be blank. Write something, or delete the post instead.");
      return;
    }
    if (draft.length > LIMIT) {
      setEditError(
        `You're ${draft.length - LIMIT} characters over the 500 limit. Trim it and save again — nothing you typed is lost.`,
      );
      return;
    }
    setEditError(null);
    setSaving(true);
    const stamp = CLOCK[Math.min(clockIndex.current, CLOCK.length - 1)];
    clockIndex.current += 1;
    editPost(post.id, draft)
      .then((updated) => {
        setPost((p) => ({
          ...p,
          text: updated && updated.content != null ? updated.content : draft,
          is_edited: updated ? Boolean(updated.edited) : true,
          updated_at: stamp,
        }));
        setSaving(false);
        setEditing(false);
        setStatus("Post updated and marked as edited.");
      })
      .catch(() => {
        setSaving(false);
        setEditError("Could not save this edit. Try again.");
      });
  };

  const submitReply = (e) => {
    e.preventDefault();
    if (!replyDraft.trim()) {
      setReplyError("A reply needs words — spaces alone won't post.");
      return;
    }
    if (replyDraft.length > LIMIT) {
      setReplyError(
        `That reply is ${replyDraft.length - LIMIT} characters over the 500 limit. Trim it and publish again — your text is still here.`,
      );
      return;
    }
    setReplyError(null);
    setSubmitting(true);
    later(() => {
      const stamp = CLOCK[Math.min(clockIndex.current, CLOCK.length - 1)];
      clockIndex.current += 1;
      setReplies((rs) => [
        {
          id: `r-${200 + rs.length}`,
          seq: rs.reduce((m, r) => Math.max(m, r.seq), 0) + 1,
          author: CURRENT_USER,
          created_at: stamp,
          text: replyDraft.trim(),
          mine: true,
          fresh: true,
        },
        ...rs,
      ]);
      setReplyDraft("");
      setSubmitting(false);
      setStatus("Reply published to the thread.");
    }, 520);
  };

  const deleteReply = (id) => {
    setReplies((rs) => rs.filter((r) => r.id !== id));
    setConfirmReply(null);
    setStatus("Reply deleted. The reply count went down by one.");
  };

  const refreshCounts = () => {
    setSyncing(true);
    setSyncNote(null);
    later(() => {
      syncIndex.current += 1;
      const first = syncIndex.current === 1;
      if (first) setPost((p) => ({ ...p, likes: p.likes + 3 }));
      setSyncAt(SYNC_CLOCK[Math.min(syncIndex.current, SYNC_CLOCK.length - 1)]);
      setSyncNote(first ? "3 new likes since 14:02." : "No new activity since the last check.");
      setSyncing(false);
    }, 680);
  };

  const styleTag = `
    .ob-f:focus-visible { outline: 2px solid ${accent}; outline-offset: 2px; }
    .ob-link { font-weight: 600; text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
    .ob-link:hover { background: ${withAlpha(accent, 0.14)}; }
    .ob-outline:hover:not(:disabled) { background: ${withAlpha(ink, 0.06)}; }
    .ob-solid:hover:not(:disabled) { opacity: 0.86; }
    .ob-danger:hover:not(:disabled) { background: ${withAlpha(accent, 0.1)}; }
    .ob-row:hover { background: ${withAlpha(ink, 0.03)}; }
    @keyframes ob-enter { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
    @keyframes ob-pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.45; } }
    .ob-enter { animation: ob-enter 240ms ease-out both; }
    .ob-skel { animation: ob-pulse 1.3s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) {
      .ob-enter, .ob-skel { animation: none !important; }
      * { transition-duration: 1ms !important; }
    }
  `;

  const labelCls = "text-[11px] font-bold uppercase tracking-[0.14em]";
  const btnBase =
    "ob-f inline-flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] h-9 px-3 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed";
  const solidStyle = {
    backgroundColor: ink,
    color: paper,
    borderRadius: brand.radius,
    border: rule2,
  };
  const outlineStyle = {
    backgroundColor: "transparent",
    color: ink,
    border: rule2,
    borderRadius: brand.radius,
  };

  const replyCount = replies.length;
  const over = replyDraft.length - LIMIT;
  const editOver = draft.length - LIMIT;
  const isOwner = currentUserId != null && currentUserId === post.author.id;

  const shell = (children) => (
    <div
      className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6"
      style={{ backgroundColor: paper, color: ink, fontFamily: brand.fontBody }}
    >
      <style>{styleTag}</style>
      {children}
    </div>
  );

  /* ---------- LOADING ---------- */
  if (loading) {
    return shell(
      <>
        <p className={labelCls} style={{ color: muted }}>
          Loading post 4821
        </p>
        <h1
          className="mt-2 text-[34px] font-bold leading-none tracking-[-0.03em]"
          style={{ fontFamily: brand.fontHeading }}
        >
          Fetching the thread
        </h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div style={{ border: rule2, borderRadius: brand.radius }} className="p-5">
            <div className="ob-skel flex items-center gap-3">
              <div className="h-9 w-9" style={{ backgroundColor: withAlpha(ink, 0.12) }} />
              <div className="h-3 w-44" style={{ backgroundColor: withAlpha(ink, 0.12) }} />
            </div>
            <div className="ob-skel mt-5 space-y-3">
              <div className="h-3 w-full" style={{ backgroundColor: withAlpha(ink, 0.1) }} />
              <div className="h-3 w-[92%]" style={{ backgroundColor: withAlpha(ink, 0.1) }} />
              <div className="h-3 w-[64%]" style={{ backgroundColor: withAlpha(ink, 0.1) }} />
            </div>
            <p className="mt-6 text-[12px]" style={{ color: muted }}>
              Reading the post, its 5 replies and the current like count.
            </p>
          </div>
          <div className="ob-skel h-48" style={{ border: rule2, borderRadius: brand.radius }} />
        </div>
      </>,
    );
  }

  /* ---------- DELETED ---------- */
  if (deleted) {
    return shell(
      <>
        <p className={labelCls} style={{ color: muted }}>
          Post 4821 · deleted
        </p>
        <h1
          className="mt-2 text-[34px] font-bold leading-none tracking-[-0.03em]"
          style={{ fontFamily: brand.fontHeading }}
        >
          Thought deleted
        </h1>
        <div
          className="ob-enter mt-6 max-w-[640px] p-6"
          style={{ border: rule2, borderRadius: brand.radius }}
        >
          <div className="flex items-start gap-3">
            <CheckCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.01em]">
                It is gone from every feed
              </h2>
              <p className="mt-2 text-[13px] leading-[1.6]" style={{ color: muted }}>
                Post 4821 and its {replyCount} {replyCount === 1 ? "reply" : "replies"} were removed
                from your profile, the explore feed and every following feed. Deleting a post can't
                be undone.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              className={btnBase + " ob-solid"}
              style={solidStyle}
              onClick={() => navigate("home")}
            >
              <Home aria-hidden="true" className="h-4 w-4" />
              Back to home feed
            </Button>
            <Button
              className={btnBase + " ob-outline"}
              style={outlineStyle}
              onClick={() => navigate("profile")}
            >
              <User aria-hidden="true" className="h-4 w-4" />
              View your profile
            </Button>
          </div>
        </div>
      </>,
    );
  }

  const ledger = [
    ["Post ID", post.id],
    ["Author", "@" + post.author.username],
    ["Published", post.created_at],
    ["Last edit", post.is_edited ? post.updated_at : "—"],
    ["Status", post.is_edited ? "Edited" : "Original"],
    ["Likes", String(post.likes)],
    ["Replies", String(replyCount)],
    ["Characters", `${post.text.length} / ${LIMIT}`],
    ["Visibility", "Public"],
  ];

  /* ---------- MAIN ---------- */
  return shell(
    <>
      <button
        type="button"
        onClick={() => navigate("home")}
        className="ob-f ob-link inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] no-underline hover:bg-transparent"
        style={{ color: muted }}
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Home feed
      </button>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={labelCls} style={{ color: muted }}>
            Post · {post.id}
          </p>
          <h1
            className="mt-1 text-[34px] font-bold leading-[1.05] tracking-[-0.03em]"
            style={{ fontFamily: brand.fontHeading }}
          >
            Thought by {post.author.display_name}
          </h1>
        </div>

        <div
          className="flex items-center gap-3 px-3 py-2"
          style={{ border: `1px solid ${hair}`, borderRadius: brand.radius }}
        >
          <Clock aria-hidden="true" className="h-4 w-4" style={{ color: muted }} />
          <p
            className="text-[12px] leading-tight"
            style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
          >
            Counts synced {syncAt}
            {syncNote ? (
              <span className="block" style={{ color: ink }}>
                {syncNote}
              </span>
            ) : null}
          </p>
          <button
            type="button"
            onClick={refreshCounts}
            disabled={syncing}
            className={btnBase + " ob-outline h-8"}
            style={outlineStyle}
          >
            {syncing ? "Refreshing…" : "Refresh counts"}
          </button>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* ============ LEFT: thread ============ */}
        <div>
          {/* post */}
          <article style={{ border: rule2, borderRadius: brand.radius }}>
            <div className="flex flex-wrap items-start justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <Avatar name={post.author.display_name} className="h-10 w-10" />
                <div>
                  <button
                    type="button"
                    onClick={() => navigate("profile")}
                    className="ob-f block text-left text-[15px] font-bold tracking-[-0.01em] hover:underline"
                    style={{ color: ink }}
                  >
                    {post.author.display_name}
                  </button>
                  <p
                    className="text-[12px]"
                    style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
                  >
                    @{post.author.username} · {post.created_at}
                  </p>
                </div>
              </div>
              {post.is_edited && (
                <Badge
                  data-testid="post-edited-marker"
                  className="text-[10px] font-bold uppercase tracking-[0.14em]"
                  style={{
                    border: `1px solid ${ink}`,
                    borderRadius: brand.radius,
                    backgroundColor: "transparent",
                    color: ink,
                    padding: "2px 6px",
                  }}
                >
                  Edited {post.updated_at.split("· ")[1]}
                </Badge>
              )}
            </div>

            {!editing || !isOwner ? (
              <div
                data-testid="post-text"
                className="px-5 pb-5 text-[15px] leading-[1.65]"
                style={{ maxWidth: "68ch" }}
              >
                <RichText text={post.text} />
              </div>
            ) : (
              <form onSubmit={saveEdit} data-testid="post-edit-form" className="px-5 pb-5">
                <div className="flex items-baseline justify-between">
                  <Label htmlFor="edit-post" className={labelCls} style={{ color: muted }}>
                    Edit your thought
                  </Label>
                  <span
                    className="text-[12px] font-bold"
                    style={{
                      color: editOver > 0 ? accent : muted,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {editOver > 0 ? `${editOver} over the limit` : `${draft.length} / ${LIMIT}`}
                  </span>
                </div>
                <Textarea
                  id="edit-post"
                  data-testid="post-edit-textarea"
                  ref={editRef}
                  rows={6}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  aria-describedby="edit-help"
                  aria-invalid={editOver > 0 || !draft.trim() ? "true" : "false"}
                  className="ob-f mt-2 w-full resize-y p-3 text-[14px] leading-[1.6]"
                  style={{
                    border: `2px solid ${editOver > 0 ? accent : ink}`,
                    borderRadius: brand.radius,
                    backgroundColor: paper,
                    color: ink,
                  }}
                />
                <p id="edit-help" className="mt-2 text-[12px]" style={{ color: muted }}>
                  Plain text only, up to 500 characters. Links, @mentions and #hashtags stay
                  clickable. Saving marks the post as edited.
                </p>
                {editError && (
                  <p
                    role="alert"
                    className="ob-enter mt-3 flex items-start gap-2 p-3 text-[13px] leading-[1.5]"
                    style={{
                      border: `2px solid ${accent}`,
                      borderRadius: brand.radius,
                      color: ink,
                    }}
                  >
                    <AlertCircle
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: accent }}
                    />
                    <span>{editError}</span>
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button
                    type="submit"
                    data-testid="post-edit-save"
                    disabled={saving || !draft.trim() || editOver > 0}
                    className={btnBase + " ob-solid"}
                    style={solidStyle}
                  >
                    {saving ? "Saving…" : "Save changes"}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setEditError(null);
                      setStatus("Edit discarded.");
                    }}
                    className={btnBase + " ob-outline"}
                    style={outlineStyle}
                  >
                    Discard edit
                  </Button>
                </div>
              </form>
            )}

            {/* post actions */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
              style={{ borderTop: rule2 }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleLike}
                  aria-pressed={post.liked}
                  className={btnBase + (post.liked ? " ob-danger" : " ob-outline")}
                  style={{
                    ...outlineStyle,
                    border: `2px solid ${post.liked ? accent : ink}`,
                    color: post.liked ? accent : ink,
                  }}
                >
                  {post.liked ? (
                    <Check aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Plus aria-hidden="true" className="h-4 w-4" />
                  )}
                  {post.liked ? "Liked" : "Like"}
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>{post.likes}</span>
                </button>
                <button
                  type="button"
                  onClick={() => replyRef.current && replyRef.current.focus()}
                  className={btnBase + " ob-outline"}
                  style={outlineStyle}
                >
                  <FileText aria-hidden="true" className="h-4 w-4" />
                  Replies
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>{replyCount}</span>
                </button>
              </div>

              {isOwner ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className={labelCls + " hidden sm:inline"} style={{ color: muted }}>
                    Your post
                  </span>
                  <button
                    type="button"
                    data-testid="post-edit-button"
                    onClick={startEdit}
                    disabled={editing}
                    className={btnBase + " ob-outline"}
                    style={outlineStyle}
                  >
                    <Edit aria-hidden="true" className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    type="button"
                    ref={deleteBtnRef}
                    onClick={() => setConfirmPost(true)}
                    className={btnBase + " ob-danger"}
                    style={{ ...outlineStyle, border: `2px solid ${accent}`, color: accent }}
                  >
                    <Trash aria-hidden="true" className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              ) : null}
            </div>
          </article>

          <p className="mt-2 text-[12px]" style={{ color: muted }}>
            Only @{post.author.username} can edit or delete this post. Everyone else sees the like
            and reply controls alone.
          </p>

          {/* reply composer */}
          <section className="mt-8">
            <h2
              className="text-[18px] font-bold tracking-[-0.02em]"
              style={{ fontFamily: brand.fontHeading }}
            >
              Write a reply
            </h2>
            <form
              onSubmit={submitReply}
              className="mt-3 p-4"
              style={{ border: rule2, borderRadius: brand.radius }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <Label htmlFor="reply-text" className={labelCls} style={{ color: muted }}>
                  Replying to @{post.author.username}
                </Label>
                <span
                  className="text-[12px] font-bold"
                  style={{ color: over > 0 ? accent : muted, fontVariantNumeric: "tabular-nums" }}
                >
                  {over > 0 ? `${over} over the limit` : `${replyDraft.length} / ${LIMIT}`}
                </span>
              </div>
              <Textarea
                id="reply-text"
                ref={replyRef}
                rows={3}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder="Say what you think — plain text, 500 characters."
                aria-describedby="reply-help"
                aria-invalid={over > 0 ? "true" : "false"}
                className="ob-f mt-2 w-full resize-y p-3 text-[14px] leading-[1.6]"
                style={{
                  border: `2px solid ${over > 0 ? accent : ink}`,
                  borderRadius: brand.radius,
                  backgroundColor: paper,
                  color: ink,
                }}
              />
              {replyError && (
                <p
                  role="alert"
                  className="ob-enter mt-3 flex items-start gap-2 p-3 text-[13px] leading-[1.5]"
                  style={{ border: `2px solid ${accent}`, borderRadius: brand.radius, color: ink }}
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: accent }}
                  />
                  <span>{replyError}</span>
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p
                  id="reply-help"
                  className="text-[12px] leading-[1.5]"
                  style={{ color: muted, maxWidth: "52ch" }}
                >
                  Posting as <strong style={{ color: ink }}>@{CURRENT_USER.username}</strong>.
                  Replies are public and show newest first. No files or images — text only.
                </p>
                <Button
                  type="submit"
                  disabled={submitting || !replyDraft.trim() || over > 0}
                  className={btnBase + " ob-solid h-10 px-5"}
                  style={solidStyle}
                >
                  {submitting ? "Publishing…" : "Publish reply"}
                </Button>
              </div>
            </form>
          </section>

          {/* replies */}
          <section className="mt-8">
            <div
              className="flex items-baseline justify-between"
              style={{ borderBottom: rule2, paddingBottom: 8 }}
            >
              <h2
                className="text-[18px] font-bold tracking-[-0.02em]"
                style={{ fontFamily: brand.fontHeading }}
              >
                Replies{" "}
                <span style={{ color: muted, fontVariantNumeric: "tabular-nums" }}>
                  {replyCount}
                </span>
              </h2>
              <p className={labelCls} style={{ color: muted }}>
                Newest first
              </p>
            </div>

            {replyCount === 0 ? (
              <div className="mt-6">
                <Empty
                  title="No replies on this thought"
                  description="Nobody has answered yet — not even a disagreement. Write the first reply and it appears here immediately, newest at the top."
                  action={
                    <Button
                      className={btnBase + " ob-solid"}
                      style={solidStyle}
                      onClick={() => replyRef.current && replyRef.current.focus()}
                    >
                      Write the first reply
                    </Button>
                  }
                />
              </div>
            ) : (
              <ol>
                {replies.map((r) => (
                  <li
                    key={r.id}
                    className={"ob-row py-4" + (r.fresh ? " ob-enter" : "")}
                    style={{ borderBottom: `1px solid ${hair}` }}
                  >
                    <div className="flex gap-4">
                      <span
                        className="mt-0.5 flex h-7 w-11 shrink-0 items-center justify-center text-[11px] font-bold tracking-[0.06em]"
                        style={{
                          border: `2px solid ${ink}`,
                          borderRadius: brand.radius,
                          color: ink,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        R-{String(r.seq).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[13px]">
                            <button
                              type="button"
                              onClick={() => navigate("profile")}
                              className="ob-f font-bold tracking-[-0.01em] hover:underline"
                              style={{ color: ink }}
                            >
                              {r.author.display_name}
                            </button>{" "}
                            <span style={{ color: muted, fontVariantNumeric: "tabular-nums" }}>
                              @{r.author.username} · {r.created_at}
                            </span>
                          </p>
                          {r.mine && confirmReply !== r.id && (
                            <button
                              type="button"
                              onClick={() => setConfirmReply(r.id)}
                              className={btnBase + " ob-danger h-8"}
                              style={{
                                ...outlineStyle,
                                border: `2px solid ${accent}`,
                                color: accent,
                              }}
                            >
                              <Trash aria-hidden="true" className="h-3.5 w-3.5" />
                              Delete reply
                            </button>
                          )}
                        </div>
                        <div
                          className="mt-1.5 text-[14px] leading-[1.6]"
                          style={{ maxWidth: "66ch" }}
                        >
                          <RichText text={r.text} />
                        </div>
                        {r.mine && confirmReply === r.id && (
                          <div
                            className="ob-enter mt-3 flex flex-wrap items-center gap-3 p-3"
                            style={{ border: `2px solid ${accent}`, borderRadius: brand.radius }}
                          >
                            <p className="text-[13px] leading-[1.5]" style={{ color: ink }}>
                              Delete reply R-{String(r.seq).padStart(2, "0")}? The thread drops to{" "}
                              <span style={{ fontVariantNumeric: "tabular-nums" }}>
                                {replyCount - 1}
                              </span>{" "}
                              replies.
                            </p>
                            <div className="ml-auto flex gap-2">
                              <button
                                type="button"
                                onClick={() => deleteReply(r.id)}
                                className={btnBase + " ob-solid h-8"}
                                style={{
                                  ...solidStyle,
                                  backgroundColor: accent,
                                  border: `2px solid ${accent}`,
                                }}
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmReply(null)}
                                className={btnBase + " ob-outline h-8"}
                                style={outlineStyle}
                              >
                                Keep it
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* ============ RIGHT: record ledger ============ */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div style={{ border: rule2, borderRadius: brand.radius }}>
            <h2 className={labelCls + " px-4 py-3"} style={{ borderBottom: rule2 }}>
              Post record
            </h2>
            <Table className="w-full text-[12px]" style={{ fontVariantNumeric: "tabular-nums" }}>
              <THead>
                <TR style={{ borderBottom: `2px solid ${ink}` }}>
                  <TH
                    scope="col"
                    className="px-4 py-2 text-left text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{ color: muted }}
                  >
                    Field
                  </TH>
                  <TH
                    scope="col"
                    className="px-4 py-2 text-right text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{ color: muted }}
                  >
                    Value
                  </TH>
                </TR>
              </THead>
              <TBody>
                {ledger.map(([k, v]) => (
                  <TR key={k} style={{ borderBottom: `1px solid ${hair}` }}>
                    <TH
                      scope="row"
                      className="px-4 py-2 text-left text-[12px] font-normal"
                      style={{ color: muted }}
                    >
                      {k}
                    </TH>
                    <TD className="px-4 py-2 text-right font-bold" style={{ color: ink }}>
                      {v}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>

          <div className="mt-6" style={{ border: rule2, borderRadius: brand.radius }}>
            <h2 className={labelCls + " px-4 py-3"} style={{ borderBottom: rule2 }}>
              Hashtags in this post
            </h2>
            <ul className="p-4">
              {["#buildinpublic", "#plaintext"].map((tag) => (
                <li key={tag} className="mb-2 last:mb-0">
                  <button
                    type="button"
                    onClick={() => navigate("hashtag")}
                    className="ob-f ob-outline flex w-full items-center justify-between px-3 py-2 text-[13px] font-bold"
                    style={outlineStyle}
                  >
                    {tag}
                    <ChevronRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="px-4 pb-4 text-[12px] leading-[1.5]" style={{ color: muted }}>
              Opening a tag lists every public post that used it, newest first.
            </p>
          </div>
        </aside>
      </div>

      {/* delete dialog */}
      {confirmPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: withAlpha(ink, 0.45) }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeDialog();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="del-title"
            aria-describedby="del-body"
            onKeyDown={onDialogKeyDown}
            className="ob-enter w-full max-w-[460px] p-6"
            style={{
              backgroundColor: paper,
              border: rule2,
              borderRadius: brand.radius,
              boxShadow: `0 24px 48px ${withAlpha(ink, 0.3)}`,
            }}
          >
            <h2
              id="del-title"
              className="text-[20px] font-bold tracking-[-0.02em]"
              style={{ fontFamily: brand.fontHeading }}
            >
              Delete this thought?
            </h2>
            <p id="del-body" className="mt-3 text-[13px] leading-[1.6]" style={{ color: muted }}>
              Post {post.id} and its{" "}
              <span style={{ color: ink, fontVariantNumeric: "tabular-nums" }}>{replyCount}</span>{" "}
              replies disappear from your profile, the explore feed and every following feed. There
              is no undo and no copy kept.
            </p>
            {deleteError && (
              <p role="alert" className="mt-3 text-[13px]" style={{ color: accent }}>
                {deleteError}
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                ref={cancelDeleteRef}
                onClick={closeDialog}
                className={btnBase + " ob-outline h-10 px-4"}
                style={outlineStyle}
              >
                <X aria-hidden="true" className="h-4 w-4" />
                Keep post
              </button>
              <button
                type="button"
                data-testid="post-delete-confirm"
                disabled={deleting}
                onClick={() => {
                  setDeleting(true);
                  setDeleteError(null);
                  deletePost(post.id)
                    .then(() => {
                      setDeleting(false);
                      setConfirmPost(false);
                      setDeleted(true);
                      setStatus("Post deleted.");
                    })
                    .catch(() => {
                      setDeleting(false);
                      setDeleteError("Could not delete this post. Try again.");
                    });
                }}
                className={btnBase + " ob-solid h-10 px-4"}
                style={{ ...solidStyle, backgroundColor: accent, border: `2px solid ${accent}` }}
              >
                <Trash aria-hidden="true" className="h-4 w-4" />
                {deleting ? "Deleting…" : "Delete post"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>,
  );
}
