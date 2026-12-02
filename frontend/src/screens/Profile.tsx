// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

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
  Stat,
  Empty,
} = UI;

const { Search, Check, X, Users, Home, Clock, Trash, Edit, Filter, AlertCircle, CheckCircle } =
  Icons;

const ME = "yash.jami";
const NOW_ISO = "2026-12-02T11:04:00";
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const POST_LIMIT = 500;
const BIO_LIMIT = 160;
const NAME_LIMIT = 50;

const INITIAL_USERS = {
  "marguerite.vo": {
    username: "marguerite.vo",
    display_name: "Marguerite Vo",
    bio: "Infrastructure writer, ex-ops. Currently reading about queueing theory and the 1968 Dutch railway timetable.",
    created_at: "2024-03-11T14:02:00",
    followers: 1284,
    following: 212,
    is_following: true,
    follows_you: true,
    posts: [
      {
        id: "4812",
        text: "Three years of incident reviews and the root cause is almost never the thing that paged you at 03:00. It is the change nobody wrote down on the Thursday before.",
        created_at: "2026-12-02T08:41:00",
        updated_at: "2026-12-02T08:41:00",
        is_edited: false,
        likes: 142,
        liked_by_me: false,
        replies: 18,
      },
      {
        id: "4790",
        text: "Reading the Dutch railway scheduling paper again. They solved deterministic timetabling with index cards, a blackboard and sheer stubbornness.",
        created_at: "2026-12-01T19:12:00",
        updated_at: "2026-12-01T19:12:00",
        is_edited: false,
        likes: 64,
        liked_by_me: true,
        replies: 7,
      },
      {
        id: "4771",
        text: "A queue is just a promise you have not kept yet.",
        created_at: "2026-11-30T07:55:00",
        updated_at: "2026-11-30T07:55:00",
        is_edited: false,
        likes: 388,
        liked_by_me: false,
        replies: 41,
      },
      {
        id: "4744",
        text: "Shipped the storage migration at 02:00 on Saturday. 1.2 TB moved with zero downtime and exactly one very tense hour in the middle.",
        created_at: "2026-11-28T22:03:00",
        updated_at: "2026-11-28T22:19:00",
        is_edited: true,
        likes: 97,
        liked_by_me: false,
        replies: 12,
      },
      {
        id: "4701",
        text: "Hot take from the ops desk: dashboards do not reduce incidents. Writing down what you changed reduces incidents.",
        created_at: "2026-11-26T11:30:00",
        updated_at: "2026-11-26T11:30:00",
        is_edited: false,
        likes: 203,
        liked_by_me: false,
        replies: 26,
      },
      {
        id: "4688",
        text: "Day one at the new desk. Same coffee, considerably better chair.",
        created_at: "2026-11-24T09:05:00",
        updated_at: "2026-11-24T09:05:00",
        is_edited: false,
        likes: 51,
        liked_by_me: false,
        replies: 4,
      },
    ],
  },
  "yash.jami": {
    username: "yash.jami",
    display_name: "Yashwanth Jami",
    bio: "Building small tools. Mostly thinking out loud about type, trains and TypeScript.",
    created_at: "2025-06-04T10:31:00",
    followers: 318,
    following: 144,
    is_following: false,
    follows_you: false,
    posts: [
      {
        id: "2210",
        text: "Spent the morning deleting code I wrote in March. Best three hours of the quarter.",
        created_at: "2026-12-02T10:22:00",
        updated_at: "2026-12-02T10:22:00",
        is_edited: false,
        likes: 38,
        liked_by_me: false,
        replies: 5,
      },
      {
        id: "2198",
        text: "Every form I have ever regretted shipping had a field that nobody on the team could explain.",
        created_at: "2026-12-01T16:47:00",
        updated_at: "2026-12-01T16:52:00",
        is_edited: true,
        likes: 112,
        liked_by_me: false,
        replies: 9,
      },
      {
        id: "2176",
        text: "Helvetica at 11px with tight tracking still beats most of what we are doing in 2026.",
        created_at: "2026-11-29T20:15:00",
        updated_at: "2026-11-29T20:15:00",
        is_edited: false,
        likes: 76,
        liked_by_me: true,
        replies: 14,
      },
      {
        id: "2150",
        text: "The train was forty minutes late, so I read the entire changelog. Genuinely the better outcome.",
        created_at: "2026-11-27T08:03:00",
        updated_at: "2026-11-27T08:03:00",
        is_edited: false,
        likes: 21,
        liked_by_me: false,
        replies: 2,
      },
      {
        id: "2131",
        text: "Draft rule for the team: if a status needs a legend, it needs a word.",
        created_at: "2026-11-25T13:40:00",
        updated_at: "2026-11-25T13:40:00",
        is_edited: false,
        likes: 64,
        liked_by_me: false,
        replies: 11,
      },
    ],
  },
  "hallie.brandt": {
    username: "hallie.brandt",
    display_name: "Hallie Brandt",
    bio: "Product at Lumen Freight. Writes about pricing, logistics and consistently bad maps.",
    created_at: "2025-01-22T08:12:00",
    followers: 842,
    following: 309,
    is_following: false,
    follows_you: false,
    posts: [
      {
        id: "0901",
        text: "Pricing page rewrite: we removed four hundred words and conversion went up. The words were doing nothing except reassuring us.",
        created_at: "2026-12-01T12:05:00",
        updated_at: "2026-12-01T12:05:00",
        is_edited: false,
        likes: 156,
        liked_by_me: false,
        replies: 22,
      },
      {
        id: "0884",
        text: "Freight is a spreadsheet wearing a truck costume.",
        created_at: "2026-11-29T09:48:00",
        updated_at: "2026-11-29T09:48:00",
        is_edited: false,
        likes: 412,
        liked_by_me: true,
        replies: 58,
      },
      {
        id: "0860",
        text: "Interviewed nine dispatchers this week. Not one of them has ever opened the map view we spent a quarter building.",
        created_at: "2026-11-25T17:21:00",
        updated_at: "2026-11-25T17:34:00",
        is_edited: true,
        likes: 88,
        liked_by_me: false,
        replies: 13,
      },
    ],
  },
  "teodora.ilic": {
    username: "teodora.ilic",
    display_name: "Teodora Ilić",
    bio: "Typesetting, archives and the Belgrade tram network. Slow opinions only.",
    created_at: "2024-09-02T16:45:00",
    followers: 2471,
    following: 188,
    is_following: true,
    follows_you: false,
    posts: [
      {
        id: "5521",
        text: "Scanned sixty pages of a 1974 type specimen today. The pencilled kerning notes in the margin are better than the specimen.",
        created_at: "2026-12-02T07:18:00",
        updated_at: "2026-12-02T07:18:00",
        is_edited: false,
        likes: 229,
        liked_by_me: false,
        replies: 19,
      },
      {
        id: "5502",
        text: "If your archive has no index, you do not have an archive. You have a pile.",
        created_at: "2026-11-30T15:44:00",
        updated_at: "2026-11-30T15:44:00",
        is_edited: false,
        likes: 341,
        liked_by_me: true,
        replies: 37,
      },
      {
        id: "5480",
        text: "Tram 2 was fourteen minutes late and I have never been happier to be carrying a book.",
        created_at: "2026-11-27T19:02:00",
        updated_at: "2026-11-27T19:02:00",
        is_edited: false,
        likes: 67,
        liked_by_me: false,
        replies: 6,
      },
    ],
  },
  "dmitri.ozols": {
    username: "dmitri.ozols",
    display_name: "Dmitri Ozols",
    bio: "Lurker. Occasionally a thought.",
    created_at: "2026-11-28T21:10:00",
    followers: 3,
    following: 41,
    is_following: false,
    follows_you: true,
    posts: [],
  },
};

const SYNC_TIMES = ["11:04", "11:12", "11:19", "11:27", "11:36"];

const fmtDate = (iso) => {
  const p = iso.slice(0, 10).split("-");
  return `${p[2]} ${MONTHS[Number(p[1]) - 1]} ${p[0]}`;
};
const fmtTime = (iso) => iso.slice(11, 16);
const fmtNum = (n) => n.toLocaleString("en-US");

export default function Screen() {
  const navigate = useNavigate();
  const ink = brand.primaryColor;
  const mute = brand.neutralColor;
  const accent = brand.accentColor;
  const rule = `2px solid ${ink}`;
  const hair = "1px solid rgba(17,17,17,0.15)";
  const num = { fontVariantNumeric: "tabular-nums" };

  const [dir, setDir] = React.useState(INITIAL_USERS);
  const [current, setCurrent] = React.useState("marguerite.vo");
  const [missing, setMissing] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [followError, setFollowError] = React.useState(null);
  const [followAttempted, setFollowAttempted] = React.useState({});
  const [editingProfile, setEditingProfile] = React.useState(false);
  const [nameDraft, setNameDraft] = React.useState("");
  const [bioDraft, setBioDraft] = React.useState("");
  const [profileErrors, setProfileErrors] = React.useState({});
  const [editingPostId, setEditingPostId] = React.useState(null);
  const [postDraft, setPostDraft] = React.useState("");
  const [postError, setPostError] = React.useState("");
  const [confirmId, setConfirmId] = React.useState(null);
  const [jump, setJump] = React.useState("");
  const [jumpError, setJumpError] = React.useState("");
  const [syncIdx, setSyncIdx] = React.useState(0);

  React.useEffect(() => {
    if (!loading) return undefined;
    const t = setTimeout(() => setLoading(false), 430);
    return () => clearTimeout(t);
  }, [loading]);

  const user = dir[current];
  const isOwn = current === ME;
  const posts = user ? user.posts : [];
  const q = query.trim().toLowerCase();
  const visiblePosts = q ? posts.filter((p) => p.text.toLowerCase().includes(q)) : posts;

  function openProfile(username) {
    setLoading(true);
    setMissing(null);
    setQuery("");
    setStatus("");
    setEditingProfile(false);
    setEditingPostId(null);
    setConfirmId(null);
    setProfileErrors({});
    if (dir[username]) setCurrent(username);
    else setMissing(username);
  }

  function handleJump(e) {
    e.preventDefault();
    const raw = jump.trim().replace(/^@/, "").toLowerCase();
    if (!raw) {
      setJumpError("Enter a username, for example teodora.ilic");
      return;
    }
    setJumpError("");
    openProfile(raw);
    setJump("");
  }

  function toggleFollow(username) {
    const u = dir[username];
    if (!u) return;
    if (!u.is_following && !followAttempted[username] && username === "hallie.brandt") {
      setFollowAttempted((prev) => ({ ...prev, [username]: true }));
      setFollowError(username);
      return;
    }
    setFollowError(null);
    setDir((prev) => ({
      ...prev,
      [username]: {
        ...prev[username],
        is_following: !prev[username].is_following,
        followers: prev[username].followers + (prev[username].is_following ? -1 : 1),
      },
    }));
    setStatus(
      u.is_following
        ? `Unfollowed @${username}. Their thoughts have left your following feed.`
        : `Following @${username}. New thoughts will appear in your following feed.`,
    );
  }

  function toggleLike(postId) {
    setDir((prev) => ({
      ...prev,
      [current]: {
        ...prev[current],
        posts: prev[current].posts.map((p) =>
          p.id === postId
            ? { ...p, liked_by_me: !p.liked_by_me, likes: p.likes + (p.liked_by_me ? -1 : 1) }
            : p,
        ),
      },
    }));
  }

  function startEditPost(p) {
    setConfirmId(null);
    setEditingPostId(p.id);
    setPostDraft(p.text);
    setPostError("");
  }

  function savePost(postId) {
    const text = postDraft.trim();
    if (!text) {
      setPostError("A thought needs some text before it can be saved.");
      return;
    }
    if (postDraft.length > POST_LIMIT) {
      setPostError(`Over the limit by ${postDraft.length - POST_LIMIT} characters.`);
      return;
    }
    setDir((prev) => ({
      ...prev,
      [current]: {
        ...prev[current],
        posts: prev[current].posts.map((p) =>
          p.id === postId ? { ...p, text, is_edited: true, updated_at: NOW_ISO } : p,
        ),
      },
    }));
    setEditingPostId(null);
    setPostError("");
    setStatus(`Thought ${postId} updated and marked as edited at ${fmtTime(NOW_ISO)}.`);
  }

  function deletePost(postId) {
    setDir((prev) => ({
      ...prev,
      [current]: { ...prev[current], posts: prev[current].posts.filter((p) => p.id !== postId) },
    }));
    setConfirmId(null);
    setEditingPostId(null);
    setStatus(`Thought ${postId} deleted. It is gone from your profile and every feed.`);
  }

  function openProfileEditor() {
    setNameDraft(user.display_name);
    setBioDraft(user.bio);
    setProfileErrors({});
    setEditingProfile(true);
  }

  function saveProfile(e) {
    e.preventDefault();
    const errs = {};
    if (!nameDraft.trim()) errs.name = "Display name is required — it is what people read first.";
    else if (nameDraft.length > NAME_LIMIT)
      errs.name = `Display name is limited to ${NAME_LIMIT} characters. Yours is ${nameDraft.length}.`;
    if (bioDraft.length > BIO_LIMIT)
      errs.bio = `Bio is limited to ${BIO_LIMIT} characters. Yours is ${bioDraft.length} — trim ${bioDraft.length - BIO_LIMIT}.`;
    setProfileErrors(errs);
    if (Object.keys(errs).length) return;
    setDir((prev) => ({
      ...prev,
      [ME]: { ...prev[ME], display_name: nameDraft.trim(), bio: bioDraft.trim() },
    }));
    setEditingProfile(false);
    setStatus(`Profile saved at ${fmtTime(NOW_ISO)}. Your display name and bio are live.`);
  }

  const labelCls = "text-[11px] font-semibold uppercase tracking-[0.14em]";
  const cellPad = "px-3 py-2.5 align-top";

  const styleTag = `
    .ob-root { color: ${ink}; background: ${brand.backgroundColor}; font-family: ${brand.fontBody}; }
    .ob-root ::selection { background: ${ink}; color: #fff; }
    .ob-root button:focus-visible, .ob-root input:focus-visible, .ob-root textarea:focus-visible, .ob-root a:focus-visible {
      outline: 2px solid ${accent}; outline-offset: 2px;
    }
    .ob-root .ob-btn {
      border-radius: 2px !important; border: 2px solid ${ink} !important;
      background: #ffffff !important; color: ${ink} !important;
      font-weight: 600 !important; letter-spacing: 0.08em; text-transform: uppercase;
      font-size: 11px; min-height: 36px; padding: 0 12px;
      transition: background-color .14s ease, color .14s ease, border-color .14s ease;
    }
    .ob-root .ob-btn:hover:not(:disabled) { background: ${ink} !important; color: #ffffff !important; }
    .ob-root .ob-btn-primary { background: ${ink} !important; color: #ffffff !important; min-height: 44px; padding: 0 20px; font-size: 12px; }
    .ob-root .ob-btn-primary:hover:not(:disabled) { background: #333333 !important; }
    .ob-root .ob-btn-danger:hover:not(:disabled) { background: ${accent} !important; border-color: ${accent} !important; color: #ffffff !important; }
    .ob-root .ob-btn-quiet { border-color: transparent !important; background: transparent !important; color: ${mute} !important; text-transform: none; letter-spacing: 0; font-size: 12px; text-decoration: underline; text-underline-offset: 3px; }
    .ob-root .ob-btn-quiet:hover:not(:disabled) { background: transparent !important; color: ${ink} !important; }
    .ob-root .ob-btn:disabled { opacity: .35; cursor: not-allowed; }
    .ob-root .ob-input {
      border: 2px solid ${ink} !important; border-radius: 2px !important; background: #ffffff !important;
      color: ${ink} !important; font-size: 14px; min-height: 40px;
    }
    .ob-root .ob-input::placeholder { color: rgba(92,92,92,.7); }
    .ob-root .ob-link { color: ${ink}; text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; background: none; border: 0; padding: 0; font: inherit; cursor: pointer; }
    .ob-root .ob-link:hover { color: ${accent}; }
    .ob-root .ob-row { transition: background-color .12s ease; }
    .ob-root .ob-row:hover { background: rgba(17,17,17,0.035); }
    .ob-root .ob-enter { animation: obIn .22s ease-out both; }
    .ob-root .ob-pulse { animation: obPulse 1.1s ease-in-out infinite; }
    @keyframes obIn { from { opacity: 0; transform: translateY(-3px); } to { opacity: 1; transform: none; } }
    @keyframes obPulse { 0%,100% { opacity: .22; } 50% { opacity: .07; } }
    @media (prefers-reduced-motion: reduce) {
      .ob-root .ob-enter, .ob-root .ob-pulse { animation: none !important; }
      .ob-root * { transition-duration: .01ms !important; }
    }
  `;

  function Eyebrow({ children, className }) {
    return (
      <span className={`${labelCls} ${className || ""}`} style={{ color: mute }}>
        {children}
      </span>
    );
  }

  const notFound = Boolean(missing);

  return (
    <div
      className="ob-root min-h-full px-4 py-6 sm:px-8 sm:py-8"
      style={{ fontFamily: brand.fontBody }}
    >
      <style>{styleTag}</style>

      <div className="mx-auto w-full max-w-[1200px]">
        <div
          className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pb-3"
          style={{ borderBottom: rule }}
        >
          <Eyebrow>Account record</Eyebrow>
          <span className={labelCls} style={{ color: mute, ...num }}>
            Signed in as @{ME} · {fmtDate(NOW_ISO)} {fmtTime(NOW_ISO)}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* ───────────────── main column ───────────────── */}
          <main className="min-w-0">
            {notFound ? (
              <section>
                <h1
                  className="text-[32px] font-bold leading-none tracking-[-0.03em] sm:text-[38px]"
                  style={{ fontFamily: brand.fontHeading }}
                >
                  @{missing}
                </h1>
                <div className="mt-6" style={{ border: rule }}>
                  <div className="px-4 py-2" style={{ borderBottom: hair }}>
                    <Eyebrow>HTTP 404 · GET /users/{missing}</Eyebrow>
                  </div>
                  <div className="px-4 py-10">
                    <Empty
                      title={`No account is registered as @${missing}`}
                      description="The username may have been changed, or it was never taken. Usernames are exact — check the spelling, or look through the directory on the right."
                      action={
                        <Button
                          className="ob-btn ob-btn-primary"
                          onClick={() => openProfile("marguerite.vo")}
                        >
                          Back to @marguerite.vo
                        </Button>
                      }
                    />
                  </div>
                </div>
              </section>
            ) : loading ? (
              <section aria-busy="true" aria-live="polite">
                <p className={labelCls} style={{ color: mute }}>
                  Loading profile record…
                </p>
                <div className="mt-4" style={{ border: rule }}>
                  <div className="space-y-3 p-6">
                    <div className="ob-pulse h-8 w-1/2" style={{ backgroundColor: ink }} />
                    <div className="ob-pulse h-3 w-1/3" style={{ backgroundColor: ink }} />
                    <div className="ob-pulse h-3 w-4/5" style={{ backgroundColor: ink }} />
                  </div>
                  <div className="grid grid-cols-3" style={{ borderTop: rule }}>
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="p-4" style={{ borderLeft: i ? hair : "none" }}>
                        <div className="ob-pulse h-6 w-12" style={{ backgroundColor: ink }} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-6 space-y-px" style={{ border: rule }}>
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="px-4 py-4"
                      style={{ borderBottom: i < 3 ? hair : "none" }}
                    >
                      <div className="ob-pulse h-3 w-full" style={{ backgroundColor: ink }} />
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <>
                {/* record sheet */}
                <section style={{ border: rule }}>
                  <div
                    className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2"
                    style={{ borderBottom: hair }}
                  >
                    <Eyebrow>Profile · @{user.username}</Eyebrow>
                    <span className={labelCls} style={{ color: mute, ...num }}>
                      Joined {fmtDate(user.created_at)}
                    </span>
                  </div>

                  <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="min-w-0">
                      <div className="flex items-start gap-4">
                        <Avatar name={user.display_name} className="h-12 w-12 shrink-0" />
                        <div className="min-w-0">
                          <h1
                            className="text-[30px] font-bold leading-[1.05] tracking-[-0.03em] sm:text-[38px]"
                            style={{ fontFamily: brand.fontHeading }}
                          >
                            {user.display_name}
                          </h1>
                          <p className="mt-1 text-[14px]" style={{ color: mute }}>
                            @{user.username}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.55]">{user.bio}</p>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {isOwn ? (
                          <Badge
                            className="rounded-none px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]"
                            style={{ backgroundColor: ink, color: "#ffffff", borderRadius: 2 }}
                          >
                            This is you
                          </Badge>
                        ) : null}
                        {!isOwn && user.follows_you ? (
                          <Badge
                            className="rounded-none px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]"
                            style={{
                              backgroundColor: "#ffffff",
                              color: ink,
                              border: `2px solid ${ink}`,
                              borderRadius: 2,
                            }}
                          >
                            Follows you
                          </Badge>
                        ) : null}
                        {!isOwn && user.is_following ? (
                          <Badge
                            className="rounded-none px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]"
                            style={{ backgroundColor: ink, color: "#ffffff", borderRadius: 2 }}
                          >
                            <Check
                              className="mr-1 inline h-3 w-3 align-[-2px]"
                              aria-hidden="true"
                            />
                            Following
                          </Badge>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-col items-stretch gap-2 md:w-[220px]">
                      {isOwn ? (
                        <>
                          <Button
                            className="ob-btn ob-btn-primary w-full justify-center"
                            onClick={openProfileEditor}
                            aria-expanded={editingProfile}
                            aria-controls="profile-editor"
                          >
                            <Edit className="mr-2 h-4 w-4" aria-hidden="true" />
                            Edit display name &amp; bio
                          </Button>
                          <p className="text-[12px] leading-[1.45]" style={{ color: mute }}>
                            Changes publish immediately to every feed that shows your thoughts.
                          </p>
                        </>
                      ) : (
                        <>
                          <Button
                            className={`ob-btn w-full justify-center ${user.is_following ? "" : "ob-btn-primary"}`}
                            onClick={() => toggleFollow(user.username)}
                            aria-pressed={user.is_following}
                          >
                            {user.is_following ? "Unfollow" : "Follow"} @{user.username}
                          </Button>
                          <Button
                            className="ob-btn w-full justify-center"
                            onClick={() => navigate("home")}
                          >
                            <Home className="mr-2 h-4 w-4" aria-hidden="true" />
                            Go to feeds
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3" style={{ borderTop: rule }}>
                    <div className="px-4 py-3" style={num}>
                      <Stat
                        label="Thoughts"
                        value={fmtNum(posts.length)}
                        hint="Public, text only"
                      />
                    </div>
                    <div className="px-4 py-3" style={{ borderLeft: hair, ...num }}>
                      <Stat
                        label="Followers"
                        value={fmtNum(user.followers)}
                        hint={`Synced ${SYNC_TIMES[syncIdx]}`}
                      />
                    </div>
                    <div className="px-4 py-3" style={{ borderLeft: hair, ...num }}>
                      <Stat
                        label="Following"
                        value={fmtNum(user.following)}
                        hint="Accounts in their feed"
                      />
                    </div>
                  </div>
                </section>

                {/* follow failure */}
                {followError ? (
                  <div
                    className="ob-enter mt-4 flex items-start gap-3 p-4"
                    role="alert"
                    style={{ border: `2px solid ${accent}` }}
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: accent }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold" style={{ color: accent }}>
                        Follow request to @{followError} timed out after 10 seconds
                      </p>
                      <p className="mt-1 text-[13px] leading-[1.5]" style={{ color: mute }}>
                        Nothing changed — you are not following this account yet. The request is
                        safe to send again.
                      </p>
                      <div className="mt-3 flex gap-2">
                        <Button className="ob-btn" onClick={() => toggleFollow(followError)}>
                          Try again
                        </Button>
                      </div>
                    </div>
                    <Button
                      className="ob-btn ob-btn-quiet shrink-0"
                      aria-label="Dismiss the follow error"
                      onClick={() => setFollowError(null)}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                ) : null}

                {/* profile editor */}
                {isOwn && editingProfile ? (
                  <section id="profile-editor" className="ob-enter mt-4" style={{ border: rule }}>
                    <div className="px-4 py-2" style={{ borderBottom: hair }}>
                      <Eyebrow>PATCH /users/me</Eyebrow>
                    </div>
                    <form className="p-5 sm:p-6" onSubmit={saveProfile} noValidate>
                      <h2
                        className="text-[20px] font-bold tracking-[-0.02em]"
                        style={{ fontFamily: brand.fontHeading }}
                      >
                        Edit your profile
                      </h2>
                      <p className="mt-1 text-[13px]" style={{ color: mute }}>
                        Your username @{ME} is permanent and cannot be changed in this version.
                      </p>

                      <div className="mt-5 grid gap-5 md:grid-cols-2">
                        <div>
                          <Label htmlFor="display_name" className={labelCls}>
                            Display name
                          </Label>
                          <Input
                            id="display_name"
                            className="ob-input mt-2 w-full"
                            value={nameDraft}
                            onChange={(e) => setNameDraft(e.target.value)}
                            aria-invalid={Boolean(profileErrors.name)}
                            aria-describedby="display_name-help"
                          />
                          <p
                            id="display_name-help"
                            className="mt-2 text-[12px] leading-[1.45]"
                            style={{ color: profileErrors.name ? accent : mute, ...num }}
                          >
                            {profileErrors.name ||
                              `${nameDraft.length} of ${NAME_LIMIT} characters used.`}
                          </p>
                        </div>

                        <div>
                          <Label htmlFor="bio" className={labelCls}>
                            Bio
                          </Label>
                          <Textarea
                            id="bio"
                            rows={3}
                            className="ob-input mt-2 w-full p-3 leading-[1.5]"
                            value={bioDraft}
                            onChange={(e) => setBioDraft(e.target.value)}
                            aria-invalid={Boolean(profileErrors.bio)}
                            aria-describedby="bio-help"
                          />
                          <p
                            id="bio-help"
                            className="mt-2 text-[12px] leading-[1.45]"
                            style={{
                              color:
                                profileErrors.bio || bioDraft.length > BIO_LIMIT ? accent : mute,
                              ...num,
                            }}
                          >
                            {profileErrors.bio ||
                              `${bioDraft.length} of ${BIO_LIMIT} characters used. Plain text only.`}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center gap-2">
                        <Button type="submit" className="ob-btn ob-btn-primary">
                          Save profile
                        </Button>
                        <Button
                          type="button"
                          className="ob-btn"
                          onClick={() => {
                            setEditingProfile(false);
                            setProfileErrors({});
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </section>
                ) : null}

                {/* permission note on other people's profiles */}
                {!isOwn ? (
                  <div className="mt-4 flex items-start gap-3 px-4 py-3" style={{ border: hair }}>
                    <Users
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: mute }}
                      aria-hidden="true"
                    />
                    <p className="text-[13px] leading-[1.5]" style={{ color: mute }}>
                      <span className={labelCls} style={{ color: ink }}>
                        Owner-only controls ·{" "}
                      </span>
                      The display name, bio and thoughts on this record can be changed only by @
                      {user.username}. You can follow, like and open any thought.
                    </p>
                  </div>
                ) : null}

                {/* status line */}
                <p aria-live="polite" className="sr-only">
                  {status}
                </p>
                {status ? (
                  <div
                    className="ob-enter mt-4 flex items-start gap-3 px-4 py-3"
                    style={{ border: rule, backgroundColor: "#ffffff" }}
                  >
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <p className="flex-1 text-[13px] leading-[1.5]">{status}</p>
                    <Button
                      className="ob-btn ob-btn-quiet shrink-0"
                      aria-label="Dismiss this confirmation"
                      onClick={() => setStatus("")}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                ) : null}

                {/* thoughts ledger */}
                <section className="mt-8">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h2
                        className="text-[22px] font-bold tracking-[-0.02em]"
                        style={{ fontFamily: brand.fontHeading }}
                      >
                        Thoughts
                      </h2>
                      <p className="mt-1 text-[13px]" style={{ color: mute, ...num }}>
                        {posts.length} published by {user.display_name} · newest first
                      </p>
                    </div>
                    <div className="w-full sm:w-[260px]">
                      <Label htmlFor="filter-thoughts" className={labelCls}>
                        Filter thoughts
                      </Label>
                      <div className="relative mt-2">
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                          style={{ color: mute }}
                          aria-hidden="true"
                        />
                        <Input
                          id="filter-thoughts"
                          type="search"
                          className="ob-input w-full pl-9"
                          placeholder="queue, migration, tram…"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {posts.length === 0 ? (
                    <div className="mt-4 px-4 py-10" style={{ border: rule }}>
                      <Empty
                        title={
                          isOwn
                            ? "You have not published a thought yet"
                            : `@${user.username} has not posted yet`
                        }
                        description={
                          isOwn
                            ? "Anything you publish lands here first, newest at the top, with its like and reply counts beside it. Write your first one from the home feed."
                            : `This account joined on ${fmtDate(user.created_at)} and has published nothing so far. Follow it and the first thought will reach your following feed.`
                        }
                        action={
                          isOwn ? (
                            <Button
                              className="ob-btn ob-btn-primary"
                              onClick={() => navigate("home")}
                            >
                              Write a thought
                            </Button>
                          ) : (
                            <Button
                              className="ob-btn ob-btn-primary"
                              onClick={() => toggleFollow(user.username)}
                            >
                              {user.is_following ? "Unfollow" : "Follow"} @{user.username}
                            </Button>
                          )
                        }
                      />
                    </div>
                  ) : visiblePosts.length === 0 ? (
                    <div className="mt-4 px-4 py-10" style={{ border: rule }}>
                      <Empty
                        title={`No thought matches “${query.trim()}”`}
                        description={`All ${posts.length} thoughts on this profile were searched. Try a shorter word, or clear the filter to see the full record.`}
                        action={
                          <Button className="ob-btn ob-btn-primary" onClick={() => setQuery("")}>
                            Clear filter
                          </Button>
                        }
                      />
                    </div>
                  ) : (
                    <div className="mt-4 overflow-x-auto" style={{ border: rule }}>
                      <Table className="w-full min-w-[720px] border-collapse text-left">
                        <THead>
                          <TR style={{ borderBottom: rule }}>
                            <TH
                              scope="col"
                              className={`${cellPad} ${labelCls} w-[64px]`}
                              style={{ color: mute }}
                            >
                              Ref
                            </TH>
                            <TH
                              scope="col"
                              className={`${cellPad} ${labelCls} w-[132px]`}
                              style={{ color: mute }}
                            >
                              Posted
                            </TH>
                            <TH
                              scope="col"
                              className={`${cellPad} ${labelCls}`}
                              style={{ color: mute }}
                            >
                              Thought
                            </TH>
                            <TH
                              scope="col"
                              className={`${cellPad} ${labelCls} w-[72px] text-right`}
                              style={{ color: mute }}
                            >
                              Likes
                            </TH>
                            <TH
                              scope="col"
                              className={`${cellPad} ${labelCls} w-[80px] text-right`}
                              style={{ color: mute }}
                            >
                              Replies
                            </TH>
                            <TH
                              scope="col"
                              className={`${cellPad} ${labelCls} w-[230px] text-right`}
                              style={{ color: mute }}
                            >
                              Actions
                            </TH>
                          </TR>
                        </THead>
                        <TBody>
                          {visiblePosts.map((p) => {
                            const editing = editingPostId === p.id;
                            const confirming = confirmId === p.id;
                            const over = postDraft.length - POST_LIMIT;
                            return (
                              <React.Fragment key={p.id}>
                                <TR className="ob-row" style={{ borderBottom: hair }}>
                                  <TD className={cellPad} style={{ color: mute, ...num }}>
                                    <span className="text-[12px]">{p.id}</span>
                                  </TD>
                                  <TD className={cellPad} style={num}>
                                    <span className="block text-[12px] font-semibold uppercase tracking-[0.06em]">
                                      {fmtDate(p.created_at)}
                                    </span>
                                    <span className="block text-[12px]" style={{ color: mute }}>
                                      {fmtTime(p.created_at)}
                                    </span>
                                  </TD>
                                  <TD className={cellPad}>
                                    <span
                                      className="block text-[11px] uppercase tracking-[0.1em]"
                                      style={{ color: mute }}
                                    >
                                      <span className="font-semibold" style={{ color: ink }}>
                                        {user.display_name}
                                      </span>{" "}
                                      @{user.username}
                                    </span>
                                    <p className="mt-1 max-w-[62ch] text-[14px] leading-[1.5]">
                                      {p.text}
                                    </p>
                                    {p.is_edited ? (
                                      <span
                                        className="mt-2 inline-block px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                                        style={{ border: `1px solid ${ink}`, color: ink, ...num }}
                                      >
                                        Edited {fmtDate(p.updated_at)} {fmtTime(p.updated_at)}
                                      </span>
                                    ) : null}
                                  </TD>
                                  <TD
                                    className={`${cellPad} text-right text-[14px] font-semibold`}
                                    style={num}
                                  >
                                    {fmtNum(p.likes)}
                                  </TD>
                                  <TD
                                    className={`${cellPad} text-right text-[14px] font-semibold`}
                                    style={num}
                                  >
                                    {fmtNum(p.replies)}
                                  </TD>
                                  <TD className={`${cellPad} text-right`}>
                                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                                      <Button
                                        className={`ob-btn ${p.liked_by_me ? "ob-btn-primary" : ""}`}
                                        style={
                                          p.liked_by_me
                                            ? { minHeight: 36, padding: "0 12px", fontSize: 11 }
                                            : undefined
                                        }
                                        aria-pressed={p.liked_by_me}
                                        onClick={() => toggleLike(p.id)}
                                      >
                                        {p.liked_by_me ? (
                                          <Check className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                        ) : null}
                                        {p.liked_by_me ? "Liked" : "Like"}
                                      </Button>
                                      <Button
                                        className="ob-btn"
                                        onClick={() => navigate("post-detail")}
                                      >
                                        Open
                                      </Button>
                                      {isOwn ? (
                                        <>
                                          <Button
                                            className="ob-btn"
                                            aria-label={`Edit thought ${p.id}`}
                                            onClick={() => startEditPost(p)}
                                          >
                                            <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                                          </Button>
                                          <Button
                                            className="ob-btn ob-btn-danger"
                                            aria-label={`Delete thought ${p.id}`}
                                            onClick={() => {
                                              setEditingPostId(null);
                                              setConfirmId(p.id);
                                            }}
                                          >
                                            <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                                          </Button>
                                        </>
                                      ) : null}
                                    </div>
                                  </TD>
                                </TR>

                                {editing ? (
                                  <TR className="ob-enter" style={{ borderBottom: hair }}>
                                    <TD colSpan={6} className="px-3 pb-4 pt-1">
                                      <div
                                        style={{ borderLeft: `2px solid ${ink}` }}
                                        className="pl-4"
                                      >
                                        <Label htmlFor={`edit-${p.id}`} className={labelCls}>
                                          Edit thought {p.id}
                                        </Label>
                                        <Textarea
                                          id={`edit-${p.id}`}
                                          rows={3}
                                          className="ob-input mt-2 w-full max-w-[70ch] p-3 text-[14px] leading-[1.5]"
                                          value={postDraft}
                                          onChange={(e) => setPostDraft(e.target.value)}
                                          aria-invalid={Boolean(postError)}
                                          aria-describedby={`edit-help-${p.id}`}
                                        />
                                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                                          <p
                                            id={`edit-help-${p.id}`}
                                            className="text-[12px]"
                                            style={{
                                              color: over > 0 || postError ? accent : mute,
                                              ...num,
                                            }}
                                          >
                                            {postError ||
                                              (over > 0
                                                ? `Over the limit by ${over} characters.`
                                                : `${postDraft.length} / ${POST_LIMIT} characters. Saving marks this thought as edited.`)}
                                          </p>
                                          <div className="flex gap-2">
                                            <Button
                                              className="ob-btn ob-btn-primary"
                                              disabled={over > 0 || !postDraft.trim()}
                                              onClick={() => savePost(p.id)}
                                            >
                                              Save changes
                                            </Button>
                                            <Button
                                              className="ob-btn"
                                              onClick={() => setEditingPostId(null)}
                                            >
                                              Cancel
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    </TD>
                                  </TR>
                                ) : null}

                                {confirming ? (
                                  <TR className="ob-enter" style={{ borderBottom: hair }}>
                                    <TD colSpan={6} className="px-3 pb-4 pt-1">
                                      <div
                                        style={{ borderLeft: `2px solid ${accent}` }}
                                        className="pl-4"
                                      >
                                        <p
                                          className="text-[13px] font-semibold"
                                          style={{ color: accent }}
                                        >
                                          Delete thought {p.id} permanently?
                                        </p>
                                        <p
                                          className="mt-1 max-w-[62ch] text-[13px] leading-[1.5]"
                                          style={{ color: mute }}
                                        >
                                          It disappears from your profile, the explore feed and
                                          every following feed, along with its {fmtNum(p.likes)}{" "}
                                          likes and {fmtNum(p.replies)} replies. This cannot be
                                          undone.
                                        </p>
                                        <div className="mt-3 flex gap-2">
                                          <Button
                                            className="ob-btn ob-btn-danger"
                                            onClick={() => deletePost(p.id)}
                                          >
                                            Delete thought
                                          </Button>
                                          <Button
                                            className="ob-btn"
                                            onClick={() => setConfirmId(null)}
                                          >
                                            Keep it
                                          </Button>
                                        </div>
                                      </div>
                                    </TD>
                                  </TR>
                                ) : null}
                              </React.Fragment>
                            );
                          })}
                        </TBody>
                      </Table>
                    </div>
                  )}

                  {visiblePosts.length > 0 ? (
                    <p className="mt-3 text-[12px]" style={{ color: mute, ...num }}>
                      Showing {visiblePosts.length} of {posts.length} thoughts · GET /users/
                      {user.username}/posts
                    </p>
                  ) : null}
                </section>
              </>
            )}
          </main>

          {/* ───────────────── side column ───────────────── */}
          <aside className="min-w-0 space-y-6">
            <section style={{ border: rule }}>
              <div className="px-4 py-2" style={{ borderBottom: hair }}>
                <Eyebrow>Jump to profile</Eyebrow>
              </div>
              <form className="p-4" onSubmit={handleJump} noValidate>
                <Label htmlFor="jump-username" className={labelCls}>
                  Username
                </Label>
                <div className="mt-2 flex gap-2">
                  <Input
                    id="jump-username"
                    className="ob-input w-full"
                    placeholder="@teodora.ilic"
                    value={jump}
                    onChange={(e) => setJump(e.target.value)}
                    aria-invalid={Boolean(jumpError)}
                    aria-describedby="jump-help"
                  />
                  <Button type="submit" className="ob-btn shrink-0">
                    Go
                  </Button>
                </div>
                <p
                  id="jump-help"
                  className="mt-2 text-[12px] leading-[1.45]"
                  style={{ color: jumpError ? accent : mute }}
                >
                  {jumpError || "Exact username, with or without the @."}
                </p>
              </form>
            </section>

            <section style={{ border: rule }}>
              <div className="px-4 py-2" style={{ borderBottom: hair }}>
                <Eyebrow>Directory</Eyebrow>
              </div>
              <h2 className="sr-only">Other accounts</h2>
              <ul>
                {Object.values(dir)
                  .filter((u) => u.username !== current)
                  .map((u, i, arr) => (
                    <li
                      key={u.username}
                      className="ob-row flex items-start justify-between gap-3 px-4 py-3"
                      style={{ borderBottom: i < arr.length - 1 ? hair : "none" }}
                    >
                      <div className="min-w-0">
                        <button
                          type="button"
                          className="ob-link text-[14px] font-semibold"
                          onClick={() => openProfile(u.username)}
                        >
                          {u.display_name}
                        </button>
                        <p className="truncate text-[12px]" style={{ color: mute }}>
                          @{u.username} · {fmtNum(u.posts.length)} thoughts
                        </p>
                        {u.username === ME ? (
                          <span
                            className="text-[11px] uppercase tracking-[0.12em]"
                            style={{ color: mute }}
                          >
                            Your account
                          </span>
                        ) : u.is_following ? (
                          <span
                            className="text-[11px] uppercase tracking-[0.12em]"
                            style={{ color: ink }}
                          >
                            <Check
                              className="mr-0.5 inline h-3 w-3 align-[-2px]"
                              aria-hidden="true"
                            />
                            Following
                          </span>
                        ) : (
                          <span
                            className="text-[11px] uppercase tracking-[0.12em]"
                            style={{ color: mute }}
                          >
                            Not following
                          </span>
                        )}
                      </div>
                      {u.username === ME ? null : (
                        <Button
                          className="ob-btn shrink-0"
                          aria-pressed={u.is_following}
                          onClick={() => toggleFollow(u.username)}
                        >
                          {u.is_following ? "Unfollow" : "Follow"}
                        </Button>
                      )}
                    </li>
                  ))}
              </ul>
            </section>

            <section style={{ border: hair }}>
              <div className="flex items-start justify-between gap-3 px-4 py-3">
                <div>
                  <span className={labelCls} style={{ color: mute }}>
                    Counts synced
                  </span>
                  <p className="text-[14px] font-semibold" style={num}>
                    {SYNC_TIMES[syncIdx]} · cached
                  </p>
                </div>
                <Button
                  className="ob-btn shrink-0"
                  onClick={() => {
                    setSyncIdx((i) => (i + 1) % SYNC_TIMES.length);
                    setLoading(true);
                  }}
                >
                  <Clock className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Refresh
                </Button>
              </div>
              <div className="px-4 pb-3">
                <p className="text-[12px] leading-[1.45]" style={{ color: mute }}>
                  Follower and like totals on this record are read from the last sync, so they can
                  trail live activity by a minute or two.
                </p>
              </div>
            </section>

            <div className="pt-1">
              <Button className="ob-btn ob-btn-quiet" onClick={() => navigate("privacy-policy")}>
                How we handle profile data
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
