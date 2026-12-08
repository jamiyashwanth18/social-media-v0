// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { clearSessionToken, createPost, getExploreFeed, getFollowingFeed } from "@/lib/api";
import { api } from "@/api/client";
import { PostText } from "@/lib/postText";

const {
  Button,
  Input,
  Textarea,
  Label,
  Badge,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  Avatar,
  Separator,
  Tabs,
  Stat,
  Empty,
} = UI;

const { Home, Filter } = Icons;

const CHAR_LIMIT = 500;

const CURRENT_USER = { display_name: "Dana Okoye", username: "danaokoye" };

const TRENDING = [
  { tag: "craft", posts: 128 },
  { tag: "shipit", posts: 96 },
  { tag: "writing", posts: 71 },
  { tag: "papers", posts: 54 },
  { tag: "slowmornings", posts: 33 },
];

// Maps a PostOut (GET /feed/explore or GET /feed/following) onto the feed row shape
// this screen renders. `in_following` marks which tab's table the row belongs to.
const mapExplorePost = (p, inFollowing) => ({
  id: p.id,
  record: p.id,
  display_name: p.authorUsername,
  username: p.authorUsername,
  created_label: p.createdAt ? new Date(p.createdAt).toLocaleString() : "",
  text: p.content,
  likes: p.likeCount ?? 0,
  liked: false,
  replies: p.replyCount ?? 0,
  is_edited: Boolean(p.edited),
  in_following: inFollowing,
  is_mine: p.authorUsername === CURRENT_USER.username,
});

const toRgba = (hex, alpha) => {
  const raw = String(hex || "#000000").replace("#", "");
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((c) => c + c)
          .join("")
      : raw;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

export default function Screen() {
  const navigate = useNavigate();
  const ink = brand.primaryColor;
  const accent = brand.accentColor;
  const muted = brand.neutralColor;
  const bg = brand.backgroundColor;
  const hair = toRgba(ink, 0.14);
  const faint = toRgba(ink, 0.04);

  const [posts, setPosts] = React.useState([]);
  const [explorePosts, setExplorePosts] = React.useState([]);
  const [tab, setTab] = React.useState("following");
  const [query, setQuery] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const [composeError, setComposeError] = React.useState(null);
  const [publishing, setPublishing] = React.useState(false);
  const [published, setPublished] = React.useState(null);
  const [syncState, setSyncState] = React.useState("synced");
  const [syncedAt, setSyncedAt] = React.useState("14:26");
  const [followingState, setFollowingState] = React.useState("loading");
  const [consent, setConsent] = React.useState(null);
  const [consentOpen, setConsentOpen] = React.useState(true);
  const [signOutOpen, setSignOutOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  const pendingText = React.useRef("");
  const signOutRef = React.useRef(null);
  const textareaRef = React.useRef(null);

  const css = `
    .ob-root :is(button, a, input, textarea, select, [tabindex]):focus-visible {
      outline: 2px solid ${accent};
      outline-offset: 2px;
    }
    @keyframes ob-row-in {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: none; }
    }
    @keyframes ob-pulse {
      0%, 100% { opacity: 0.25; }
      50% { opacity: 0.6; }
    }
    @keyframes ob-slide-up {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: none; }
    }
    .ob-enter { animation: ob-row-in 280ms ease-out both; }
    .ob-up { animation: ob-slide-up 220ms ease-out both; }
    .ob-pulse { animation: ob-pulse 1.1s ease-in-out infinite; }
    .ob-row:hover { background-color: ${faint}; }
    @media (prefers-reduced-motion: reduce) {
      .ob-enter, .ob-up, .ob-pulse { animation: none !important; }
      .ob-root * { transition: none !important; }
    }
  `;

  // Publish: call the generated client, then the row lands at the top of the feed.
  React.useEffect(() => {
    if (!publishing) return undefined;
    let cancelled = false;
    createPost(pendingText.current)
      .then((created) => {
        if (cancelled) return;
        const fresh = {
          id: created.id,
          record: created.id,
          display_name: CURRENT_USER.display_name,
          username: CURRENT_USER.username,
          created_label: "Today 14:29",
          text: created.content,
          likes: created.like_count ?? 0,
          liked: false,
          replies: created.reply_count ?? 0,
          is_edited: false,
          in_following: true,
          is_mine: true,
          isNew: true,
        };
        setPosts((prev) => [fresh, ...prev]);
        setPublished(created.id);
        setDraft("");
        setPublishing(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setComposeError(err instanceof Error ? err.message : "Could not publish this post.");
        setPublishing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [publishing]);

  React.useEffect(() => {
    if (signOutOpen && signOutRef.current) signOutRef.current.focus();
  }, [signOutOpen]);

  // GET /feed/explore (AC-025, AC-026): loads the public explore feed, newest first.
  // Reloading (mount, or a manual "Sync feed"/"Retry sync") asks the server again, so a
  // post that was removed — or whose author's account was deleted — simply stops
  // appearing.
  const loadExploreFeed = React.useCallback(() => {
    setSyncState("syncing");
    getExploreFeed()
      .then((fetched) => {
        setExplorePosts(fetched.map((p) => mapExplorePost(p, false)));
        setSyncState("synced");
        setSyncedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      })
      .catch(() => {
        setSyncState("error");
      });
  }, []);

  // GET /feed/following (AC-027, AC-028): loads the posts from the people the
  // signed-in user follows, newest first. An empty list is the empty state —
  // whether that's because they follow no one, or because the people they follow
  // haven't posted (AC-028).
  const loadFollowingFeed = React.useCallback(() => {
    setFollowingState("loading");
    getFollowingFeed()
      .then((fetched) => {
        setPosts(fetched.map((p) => mapExplorePost(p, true)));
        setFollowingState("loaded");
      })
      .catch(() => {
        setFollowingState("error");
      });
  }, []);

  React.useEffect(() => {
    loadExploreFeed();
    loadFollowingFeed();
  }, [loadExploreFeed, loadFollowingFeed]);

  const startSync = () => {
    loadExploreFeed();
    loadFollowingFeed();
  };

  // AC-007: ending the session is a client-side fact (the token is cleared and the
  // signed-out screen is shown) whether or not the server call to revoke it
  // succeeds — nobody should be stuck "signed in" on this device just because the
  // network dropped the request.
  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await api.POST("/auth/logout");
    } catch {
      // The token is cleared locally regardless: see the comment above.
    } finally {
      clearSessionToken();
      setSigningOut(false);
      setSignOutOpen(false);
      navigate("signin");
    }
  };

  const handlePublish = (event) => {
    if (event) event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      setComposeError("There's nothing to publish yet — write a thought first.");
      if (textareaRef.current) textareaRef.current.focus();
      return;
    }
    if (draft.length > CHAR_LIMIT) {
      setComposeError(
        `You're ${draft.length - CHAR_LIMIT} characters over the ${CHAR_LIMIT}-character limit. Trim it and publish again.`,
      );
      if (textareaRef.current) textareaRef.current.focus();
      return;
    }
    setComposeError(null);
    setPublished(null);
    pendingText.current = trimmed;
    setPublishing(true);
  };

  const toggleLike = (id) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p,
      ),
    );
  };

  const renderText = (text) => {
    const parts = text.split(/(https?:\/\/[^\s]+|@[A-Za-z0-9_]+|#[A-Za-z0-9_]+)/g);
    return parts.map((part, i) => {
      if (/^https?:\/\//.test(part)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 break-all"
            style={{ color: ink, textDecorationThickness: "2px" }}
          >
            {part}
          </a>
        );
      }
      if (/^@/.test(part)) {
        return (
          <button
            key={i}
            type="button"
            onClick={() => navigate("profile")}
            className="font-semibold underline underline-offset-2"
            style={{ color: ink }}
          >
            {part}
          </button>
        );
      }
      if (/^#/.test(part)) {
        return (
          <button
            key={i}
            type="button"
            onClick={() => navigate("hashtag")}
            className="font-semibold underline underline-offset-2"
            style={{ color: accent }}
          >
            {part}
          </button>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  const followingPosts = posts;
  const basePosts = tab === "following" ? followingPosts : explorePosts;
  const feedLoading = tab === "following" ? followingState === "loading" : syncState === "syncing";
  const q = query.trim().toLowerCase();
  const visible = q
    ? basePosts.filter(
        (p) =>
          p.text.toLowerCase().includes(q) ||
          p.display_name.toLowerCase().includes(q) ||
          p.username.toLowerCase().includes(q),
      )
    : basePosts;

  const remaining = CHAR_LIMIT - draft.length;
  const overBy = remaining < 0 ? Math.abs(remaining) : 0;
  const likesGiven = posts.filter((p) => p.liked).length;

  const labelCls = "text-[11px] font-bold uppercase tracking-[0.16em]";
  const boxStyle = { border: `2px solid ${ink}`, borderRadius: brand.radius };

  const ghostButton = {
    border: `2px solid ${ink}`,
    borderRadius: brand.radius,
    backgroundColor: bg,
    color: ink,
  };

  return (
    <div
      className="ob-root min-h-full px-4 pt-6 sm:px-8 lg:px-10"
      style={{
        backgroundColor: bg,
        color: ink,
        fontFamily: brand.fontBody,
        paddingBottom: consent === null && consentOpen ? 184 : 56,
      }}
    >
      <style>{css}</style>

      {/* ---------- Screen header ---------- */}
      <header className="mx-auto w-full max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-4">
          <div>
            <p className={labelCls} style={{ color: muted }}>
              Reverse-chronological &middot; plain text
            </p>
            <h1
              className="mt-2 text-[34px] font-bold leading-none tracking-[-0.03em] sm:text-[40px]"
              style={{ fontFamily: brand.fontHeading }}
            >
              Home feed
            </h1>
            <p className="mt-3 text-[13px]" style={{ color: muted }}>
              Signed in as{" "}
              <button
                type="button"
                onClick={() => navigate("profile")}
                className="font-semibold underline underline-offset-2"
                style={{ color: ink }}
              >
                {CURRENT_USER.display_name} @{CURRENT_USER.username}
              </button>{" "}
              &middot; session ends 18:40 unless you keep reading
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="flex items-center gap-2">
              <span
                className={labelCls + " inline-flex items-center gap-1.5"}
                style={{ color: syncState === "error" ? accent : muted }}
              >
                {syncState === "syncing" ? (
                  <React.Fragment>
                    <span
                      className="ob-pulse inline-block h-2 w-2"
                      style={{ backgroundColor: ink }}
                      aria-hidden="true"
                    />
                    Syncing feed
                  </React.Fragment>
                ) : syncState === "error" ? (
                  <React.Fragment>
                    <Icons.AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Stale &middot; {syncedAt}
                  </React.Fragment>
                ) : (
                  <React.Fragment>
                    <Icons.Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Synced {syncedAt}
                  </React.Fragment>
                )}
              </span>
              <Button
                type="button"
                onClick={startSync}
                disabled={syncState === "syncing"}
                className={
                  "h-9 px-3 text-[12px] font-bold uppercase tracking-[0.12em] transition-opacity " +
                  (syncState === "syncing" ? "opacity-40" : "hover:opacity-70")
                }
                style={ghostButton}
              >
                {syncState === "syncing" ? "Syncing…" : "Sync feed"}
              </Button>
            </div>

            {signOutOpen ? (
              <div
                role="dialog"
                aria-label="Confirm sign out"
                className="ob-up flex items-center gap-2 px-3 py-2"
                style={boxStyle}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSignOutOpen(false);
                }}
              >
                <span className="text-[12px]" style={{ color: muted }}>
                  End this session?
                </span>
                <Button
                  ref={signOutRef}
                  type="button"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  className="h-9 px-3 text-[12px] font-bold uppercase tracking-[0.12em] transition-opacity hover:opacity-80 disabled:opacity-60"
                  style={{
                    backgroundColor: ink,
                    color: bg,
                    borderRadius: brand.radius,
                  }}
                >
                  {signingOut ? "Signing out…" : "Sign out"}
                </Button>
                <Button
                  type="button"
                  disabled={signingOut}
                  onClick={() => setSignOutOpen(false)}
                  className="h-9 px-3 text-[12px] font-bold uppercase tracking-[0.12em] hover:opacity-70"
                  style={ghostButton}
                >
                  Stay
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                onClick={() => setSignOutOpen(true)}
                className="h-9 px-3 text-[12px] font-bold uppercase tracking-[0.12em] hover:opacity-70"
                style={ghostButton}
              >
                Sign out
              </Button>
            )}
          </div>
        </div>
        <div style={{ height: 2, backgroundColor: ink }} />
      </header>

      {/* ---------- Body ---------- */}
      <div className="mx-auto grid w-full max-w-[1180px] gap-8 pt-6 lg:grid-cols-[minmax(0,1fr)_292px]">
        <main>
          {/* Compose — the focal point */}
          <section aria-labelledby="compose-heading" style={boxStyle}>
            <div
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
              style={{ borderBottom: `2px solid ${ink}` }}
            >
              <h2 id="compose-heading" className={labelCls}>
                Compose a thought
              </h2>
              <span className={labelCls} style={{ color: muted }}>
                Text only &middot; no attachments
              </span>
            </div>

            <form onSubmit={handlePublish} className="px-4 py-4">
              <Label htmlFor="thought" className="mb-2 block text-[13px] font-semibold">
                What are you thinking, Dana?
              </Label>
              <Textarea
                id="thought"
                data-testid="composer-input"
                ref={textareaRef}
                value={draft}
                disabled={publishing}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (composeError) setComposeError(null);
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handlePublish(e);
                }}
                rows={4}
                placeholder="Mentions like @rwambui and tags like #craft become links."
                className="w-full resize-y p-3 text-[15px] leading-[1.55] outline-none"
                style={{
                  border: `2px solid ${overBy > 0 ? accent : ink}`,
                  borderRadius: brand.radius,
                  backgroundColor: publishing ? faint : bg,
                  color: ink,
                  fontFamily: brand.fontBody,
                }}
                aria-describedby="counter-hint"
                aria-invalid={overBy > 0 ? "true" : "false"}
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p
                  id="counter-hint"
                  className="text-[12px] tabular-nums"
                  style={{ color: overBy > 0 ? accent : muted }}
                >
                  <span className="font-bold">{draft.length}</span> / {CHAR_LIMIT} characters
                  {overBy > 0 ? (
                    <span data-testid="composer-overlimit"> — {overBy} over the limit</span>
                  ) : (
                    " · ⌘ + Enter publishes"
                  )}
                </p>
                <Button
                  type="submit"
                  data-testid="composer-submit"
                  disabled={publishing || overBy > 0 || !draft.trim()}
                  className={
                    "h-11 px-6 text-[13px] font-bold uppercase tracking-[0.14em] transition-opacity " +
                    (publishing ? "opacity-50" : "hover:opacity-80")
                  }
                  style={{
                    backgroundColor: ink,
                    color: bg,
                    borderRadius: brand.radius,
                  }}
                >
                  {publishing ? "Publishing…" : "Publish thought"}
                </Button>
              </div>

              {composeError ? (
                <p
                  role="alert"
                  className="ob-up mt-3 flex items-start gap-2 px-3 py-2 text-[13px]"
                  style={{
                    border: `2px solid ${accent}`,
                    borderRadius: brand.radius,
                    color: accent,
                  }}
                >
                  <Icons.AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{composeError}</span>
                </p>
              ) : null}

              {published ? (
                <p
                  role="status"
                  className="ob-up mt-3 flex items-center justify-between gap-3 px-3 py-2 text-[13px]"
                  style={{ border: `2px solid ${ink}`, borderRadius: brand.radius }}
                >
                  <span className="flex items-center gap-2 tabular-nums">
                    <Icons.CheckCircle className="h-4 w-4" aria-hidden="true" />
                    Published as &#8470; {published} — live on your profile and the explore feed.
                  </span>
                  <Button
                    type="button"
                    onClick={() => setPublished(null)}
                    aria-label="Dismiss publish confirmation"
                    className="h-8 w-8 shrink-0 hover:opacity-60"
                    style={ghostButton}
                  >
                    <Icons.X className="mx-auto h-4 w-4" aria-hidden="true" />
                  </Button>
                </p>
              ) : null}
            </form>
          </section>

          {/* Feed controls */}
          <section aria-labelledby="feed-heading" className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2
                id="feed-heading"
                className="text-[20px] font-bold tracking-[-0.02em]"
                style={{ fontFamily: brand.fontHeading }}
              >
                {tab === "following" ? "From people you follow" : "Explore — everyone"}
              </h2>
              <div className="w-full sm:w-[280px]">
                <Label
                  htmlFor="feed-filter"
                  className={labelCls + " mb-1.5 block"}
                  style={{ color: muted }}
                >
                  Filter these thoughts
                </Label>
                <div className="relative">
                  <Icons.Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2"
                    aria-hidden="true"
                    style={{ color: muted }}
                  />
                  <Input
                    id="feed-filter"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="name, word or #tag"
                    className="h-10 w-full pl-8 pr-9 text-[13px] outline-none"
                    style={{
                      border: `2px solid ${ink}`,
                      borderRadius: brand.radius,
                      backgroundColor: bg,
                      color: ink,
                    }}
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear the feed filter"
                      className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center hover:opacity-60"
                    >
                      <Icons.X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <Tabs
                tabs={[
                  { key: "following", label: `Following (${followingPosts.length})` },
                  { key: "explore", label: `Explore (${explorePosts.length})` },
                ]}
                active={tab}
                onChange={setTab}
              />
            </div>

            <p className="mt-3 text-[12px] tabular-nums" style={{ color: muted }}>
              Showing {visible.length} of {basePosts.length} thoughts &middot; newest first
              {query ? ` · filtered by “${query}”` : ""}
            </p>

            {tab === "explore" && syncState === "error" ? (
              <div
                role="alert"
                className="ob-up mt-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                style={{ border: `2px solid ${accent}`, borderRadius: brand.radius }}
              >
                <p className="flex items-start gap-2 text-[13px]" style={{ color: accent }}>
                  <Icons.AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="font-bold">Sync failed.</strong> The feed service
                    didn&rsquo;t answer in time, so this is the copy from {syncedAt}. Your draft is
                    untouched.
                  </span>
                </p>
                <Button
                  type="button"
                  onClick={startSync}
                  className="h-9 px-4 text-[12px] font-bold uppercase tracking-[0.12em] hover:opacity-80"
                  style={{
                    backgroundColor: accent,
                    color: bg,
                    borderRadius: brand.radius,
                  }}
                >
                  Retry sync
                </Button>
              </div>
            ) : null}

            {tab === "following" && followingState === "error" ? (
              <div
                role="alert"
                className="ob-up mt-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                style={{ border: `2px solid ${accent}`, borderRadius: brand.radius }}
              >
                <p className="flex items-start gap-2 text-[13px]" style={{ color: accent }}>
                  <Icons.AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="font-bold">Couldn&rsquo;t load your following feed.</strong>{" "}
                    The feed service didn&rsquo;t answer in time. Your draft is untouched.
                  </span>
                </p>
                <Button
                  type="button"
                  onClick={startSync}
                  className="h-9 px-4 text-[12px] font-bold uppercase tracking-[0.12em] hover:opacity-80"
                  style={{
                    backgroundColor: accent,
                    color: bg,
                    borderRadius: brand.radius,
                  }}
                >
                  Retry sync
                </Button>
              </div>
            ) : null}

            {/* The ledger */}
            <div className="mt-4 overflow-x-auto" style={boxStyle}>
              <Table
                className="w-full min-w-[640px] border-collapse text-left"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                <THead>
                  <TR style={{ borderBottom: `2px solid ${ink}` }}>
                    <TH
                      scope="col"
                      className={labelCls + " w-[116px] px-4 py-2.5"}
                      style={{ color: muted }}
                    >
                      Record
                    </TH>
                    <TH
                      scope="col"
                      className={labelCls + " hidden w-[196px] px-3 py-2.5 md:table-cell"}
                      style={{ color: muted }}
                    >
                      Author
                    </TH>
                    <TH scope="col" className={labelCls + " px-3 py-2.5"} style={{ color: muted }}>
                      Thought
                    </TH>
                    <TH
                      scope="col"
                      className={labelCls + " w-[116px] px-3 py-2.5"}
                      style={{ color: muted }}
                    >
                      Likes
                    </TH>
                    <TH
                      scope="col"
                      className={labelCls + " w-[132px] px-4 py-2.5"}
                      style={{ color: muted }}
                    >
                      Replies
                    </TH>
                  </TR>
                </THead>
                <TBody>
                  {feedLoading
                    ? [0, 1, 2, 3].map((i) => (
                        <TR key={"sk-" + i} style={{ borderBottom: `1px solid ${hair}` }}>
                          <TD className="px-4 py-4" colSpan={5}>
                            <div
                              className="ob-pulse h-3 w-full"
                              style={{
                                backgroundColor: ink,
                                maxWidth: ["72%", "88%", "60%", "80%"][i],
                              }}
                              aria-hidden="true"
                            />
                            <span className="sr-only">Loading thoughts</span>
                          </TD>
                        </TR>
                      ))
                    : visible.map((p) => (
                        <TR
                          key={p.id}
                          className={"ob-row align-top " + (p.isNew ? "ob-enter" : "")}
                          style={{ borderBottom: `1px solid ${hair}` }}
                        >
                          <TD className="px-4 py-3.5 align-top">
                            <div className="text-[12px] font-bold tabular-nums tracking-[0.06em]">
                              &#8470; {p.record}
                            </div>
                            <div
                              className="mt-1 text-[11px] uppercase tracking-[0.08em] tabular-nums"
                              style={{ color: muted }}
                            >
                              {p.created_label}
                            </div>
                          </TD>

                          <TD className="hidden px-3 py-3.5 align-top md:table-cell">
                            <div className="flex items-start gap-2">
                              <Avatar name={p.display_name} className="h-7 w-7 shrink-0" />
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => navigate("profile")}
                                  className="block max-w-full truncate text-[13px] font-semibold hover:underline"
                                >
                                  {p.display_name}
                                </button>
                                <span
                                  className="block truncate text-[12px]"
                                  style={{ color: muted }}
                                >
                                  @{p.username}
                                </span>
                              </div>
                            </div>
                          </TD>

                          <TD className="px-3 py-3.5 align-top">
                            <div className="mb-1 flex items-center gap-2 md:hidden">
                              <span className="text-[13px] font-semibold">{p.display_name}</span>
                              <span className="text-[12px]" style={{ color: muted }}>
                                @{p.username}
                              </span>
                            </div>
                            <p className="max-w-[64ch] text-[14px] leading-[1.6]">
                              <PostText text={p.text} />
                            </p>
                            {(p.is_edited || p.is_mine) && (
                              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                {p.is_mine ? (
                                  <Badge
                                    className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
                                    style={{
                                      backgroundColor: ink,
                                      color: bg,
                                      borderRadius: brand.radius,
                                    }}
                                  >
                                    Your post
                                  </Badge>
                                ) : null}
                                {p.is_edited ? (
                                  <Badge
                                    className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
                                    style={{
                                      border: `1px solid ${ink}`,
                                      color: ink,
                                      backgroundColor: bg,
                                      borderRadius: brand.radius,
                                    }}
                                  >
                                    Edited
                                  </Badge>
                                ) : null}
                              </div>
                            )}
                          </TD>

                          <TD className="px-3 py-3.5 align-top">
                            <button
                              type="button"
                              aria-pressed={p.liked}
                              onClick={() => toggleLike(p.id)}
                              className="inline-flex h-9 min-w-[88px] items-center justify-center gap-1.5 px-2 text-[12px] font-bold uppercase tracking-[0.1em] tabular-nums transition-colors"
                              style={{
                                border: `2px solid ${ink}`,
                                borderRadius: brand.radius,
                                backgroundColor: p.liked ? ink : bg,
                                color: p.liked ? bg : ink,
                              }}
                            >
                              {p.liked ? (
                                <Icons.Check className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : null}
                              {p.likes} {p.liked ? "Liked" : "Like"}
                            </button>
                          </TD>

                          <TD className="px-4 py-3.5 align-top">
                            <button
                              type="button"
                              onClick={() => navigate("post-detail")}
                              aria-label={`Open the thread on ${p.display_name}'s thought, ${p.replies} replies`}
                              className="inline-flex h-9 items-center gap-1 text-[12px] font-semibold tabular-nums hover:underline"
                            >
                              {p.replies} {p.replies === 1 ? "reply" : "replies"}
                              <Icons.ChevronRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </TD>
                        </TR>
                      ))}
                </TBody>
              </Table>

              {!feedLoading && visible.length === 0 ? (
                <div className="px-4 py-10">
                  {query ? (
                    <Empty
                      title="No thought matches that filter"
                      description={`Nothing in the ${
                        tab === "following" ? "following" : "explore"
                      } feed mentions “${query}”. Try a shorter word, or clear the filter and read the whole ledger.`}
                      action={
                        <Button
                          type="button"
                          onClick={() => setQuery("")}
                          className="h-10 px-4 text-[12px] font-bold uppercase tracking-[0.12em] hover:opacity-80"
                          style={{
                            backgroundColor: ink,
                            color: bg,
                            borderRadius: brand.radius,
                          }}
                        >
                          Clear filter
                        </Button>
                      }
                    />
                  ) : tab === "following" ? (
                    <Empty
                      title="Your following feed is empty"
                      description="Follow some people or visit the explore feed to find posts worth reading."
                      action={
                        <Button
                          type="button"
                          onClick={() => setTab("explore")}
                          className="h-10 px-4 text-[12px] font-bold uppercase tracking-[0.12em] hover:opacity-80"
                          style={{
                            backgroundColor: ink,
                            color: bg,
                            borderRadius: brand.radius,
                          }}
                        >
                          Go to the explore feed
                        </Button>
                      }
                    />
                  ) : null}
                </div>
              ) : null}
            </div>

            <p className="mt-3 text-[12px]" style={{ color: muted }}>
              End of the ledger for this view. Older thoughts load as you sync.
            </p>
          </section>
        </main>

        {/* ---------- Rail ---------- */}
        <aside className="space-y-6">
          <section aria-labelledby="glance-heading" style={boxStyle}>
            <h2
              id="glance-heading"
              className={labelCls + " px-4 py-2.5"}
              style={{ borderBottom: `2px solid ${ink}` }}
            >
              Your counters
            </h2>
            <div className="px-4 py-3">
              <Stat
                className="tabular-nums"
                label="Characters left"
                value={String(remaining)}
                hint={`${CHAR_LIMIT} per thought`}
              />
              <div style={{ borderTop: `1px solid ${hair}`, margin: "12px 0" }} />
              <Stat
                className="tabular-nums"
                label="Thoughts in view"
                value={String(visible.length)}
                hint={tab === "following" ? "Following feed" : "Explore feed"}
              />
              <div style={{ borderTop: `1px solid ${hair}`, margin: "12px 0" }} />
              <Stat
                className="tabular-nums"
                label="Likes you've given"
                value={String(likesGiven)}
                hint="On what's loaded here"
              />
            </div>
          </section>

          <section aria-labelledby="tags-heading" style={boxStyle}>
            <h2
              id="tags-heading"
              className={labelCls + " px-4 py-2.5"}
              style={{ borderBottom: `2px solid ${ink}` }}
            >
              Tags moving today
            </h2>
            <ul className="px-1 py-1">
              {TRENDING.map((t, i) => (
                <li
                  key={t.tag}
                  style={{
                    borderBottom: i === TRENDING.length - 1 ? "none" : `1px solid ${hair}`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => navigate("hashtag")}
                    className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:opacity-70"
                  >
                    <span className="text-[13px] font-semibold" style={{ color: accent }}>
                      #{t.tag}
                    </span>
                    <span className="text-[12px] tabular-nums" style={{ color: muted }}>
                      {t.posts} posts
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="legal-heading" className="px-1">
            <h2 id="legal-heading" className={labelCls} style={{ color: muted }}>
              This browser
            </h2>
            <Separator className="my-2" />
            <p className="text-[12px] leading-[1.6]" style={{ color: muted }}>
              Cookie choice:{" "}
              <span className="font-semibold" style={{ color: ink }}>
                {consent === null
                  ? "not recorded yet"
                  : consent === "accepted"
                    ? "Accepted"
                    : "Non-essential declined"}
              </span>
              {consent !== null ? (
                <React.Fragment>
                  {" "}
                  &middot;{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setConsent(null);
                      setConsentOpen(true);
                    }}
                    className="font-semibold underline underline-offset-2"
                    style={{ color: ink }}
                  >
                    Change
                  </button>
                </React.Fragment>
              ) : null}
            </p>
            <button
              type="button"
              onClick={() => navigate("privacy-policy")}
              className="mt-2 text-[12px] font-semibold underline underline-offset-2"
            >
              Read the privacy policy
            </button>
          </section>
        </aside>
      </div>

      {/* ---------- Cookie / consent notice ---------- */}
      {consent === null && consentOpen ? (
        <div
          role="region"
          aria-label="Cookie and consent notice"
          className="ob-up fixed inset-x-0 bottom-0 z-40 px-4 pb-4 sm:px-8"
        >
          <div
            className="mx-auto flex w-full max-w-[1180px] flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
            style={{ backgroundColor: bg, border: `2px solid ${ink}`, borderRadius: brand.radius }}
          >
            <div className="max-w-[72ch]">
              <p className={labelCls}>Cookies &amp; your choice</p>
              <p className="mt-1.5 text-[13px] leading-[1.6]" style={{ color: muted }}>
                We set one cookie to keep you signed in and one to remember this answer. Nothing is
                sold, nothing is handed to advertisers. Decline and only the sign-in cookie stays.{" "}
                <button
                  type="button"
                  onClick={() => navigate("privacy-policy")}
                  className="font-semibold underline underline-offset-2"
                  style={{ color: ink }}
                >
                  Read the privacy policy
                </button>
                .
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                type="button"
                onClick={() => {
                  setConsent("declined");
                  setConsentOpen(false);
                }}
                className="h-11 px-4 text-[12px] font-bold uppercase tracking-[0.12em] hover:opacity-70"
                style={ghostButton}
              >
                Decline non-essential
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setConsent("accepted");
                  setConsentOpen(false);
                }}
                className="h-11 px-5 text-[12px] font-bold uppercase tracking-[0.12em] hover:opacity-80"
                style={{ backgroundColor: ink, color: bg, borderRadius: brand.radius }}
              >
                Accept cookies
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
