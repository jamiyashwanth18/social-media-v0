// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Input, Label, Switch, Badge, Table, THead, TBody, TR, TH, TD, Tabs, Empty } = UI;

const { Search, Check, X, ChevronRight, Clock, Edit, ArrowLeft, AlertCircle } = Icons;

const POLICY_META = {
  version: "1.4",
  effective: "1 Dec 2026",
  reviewed: "18 Nov 2026",
  readingTime: "4 min",
};

const SECTIONS = [
  {
    num: "01",
    id: "scope",
    title: "Scope of this policy",
    body: [
      "This policy covers the site where you write thoughts of up to 500 characters, follow people, like posts and reply to them. It applies whether you are signed in, signed out, or have never held an account here.",
      "It describes the service as it runs today, 2 December 2026. Where something is not built yet — closing an account and exporting your data are the two — this policy says so plainly rather than promising it in a future tense.",
    ],
  },
  {
    num: "02",
    id: "collect",
    title: "What we collect",
    body: ["Three things, and nothing past them."],
    defs: [
      {
        term: "What you type at sign-up",
        text: "An email address, a username, a display name and a password. The password is hashed before it is stored: the plain password is never written to the database, never printed in a log, and never returned by the API.",
      },
      {
        term: "What you publish",
        text: "The text of every post and reply, up to 500 characters each, together with the hashtags and @mentions inside it. Posts are plain text — there is no upload control anywhere on this site, so we hold no photographs, video or audio of yours.",
      },
      {
        term: "What happens as you read",
        text: "The likes and follows you create, the timestamp on each one, and a session token kept in a cookie so you stay signed in between visits.",
      },
    ],
    after: [
      "We run no advertising, no third-party analytics and no tracking pixels. There is no data broker in this picture, because there is no data sale.",
    ],
  },
  {
    num: "03",
    id: "use",
    title: "How we use it",
    body: [
      "Your email address does one job: it identifies your account when you sign in. It is not shown on your profile, not attached to a post, and not handed to another user.",
      "Everything else builds the two feeds. Explore lists every public post, newest first. Following lists the posts of the accounts you follow. Likes and replies are counted, and those counts are shown under each post alongside the author and the time.",
      "We read records when we are investigating abuse or a failure on our side. There are no private messages on this service, so there is no private correspondence here for anyone to read.",
    ],
  },
  {
    num: "04",
    id: "cookies",
    title: "Cookies and local storage",
    body: [
      "Two cookies, both necessary. Declining the consent notice does not stop you reading the site; it only stops us setting anything past this list, and the list is already as short as it goes.",
    ],
    table: true,
    after: [
      "No analytics cookie. No advertising cookie. No fingerprinting script, and no pixel loaded from anybody else's domain.",
    ],
  },
  {
    num: "05",
    id: "visible",
    title: "What other people can see",
    body: [
      "Public to anyone on the internet, signed in or not: your username, your display name, your bio, every post and reply you publish, the time you published it, whether a post has been edited, and the like and reply counts on it.",
      "Never public: your email address, your password in any form, and your session tokens.",
      "Treat the compose box as a public square. A thought you publish can be read, quoted and screenshotted by people who will never hold an account here.",
    ],
  },
  {
    num: "06",
    id: "retention",
    title: "How long we keep it",
    body: [
      "Posts and replies stay until you delete them. Deleting a post removes it from your profile, from the explore feed and from every following feed in the same request — there is no holding bin.",
      "Likes and follows last until you unlike or unfollow. Sessions expire after fourteen days without activity and the expired token is purged; signing out ends the session at once.",
    ],
    note: {
      label: "Not in this version",
      text: "Closing an account and exporting your data are not built yet. Until they are, write to the privacy inbox: we will close an account by hand within thirty days and confirm in writing when it is done.",
    },
  },
  {
    num: "07",
    id: "contact",
    title: "Your choices and how to reach us",
    body: [
      "You can edit your display name and bio, delete any post or reply you wrote, and unfollow anyone, at any time, without asking us first.",
      "For anything else — a question, a correction, a request to close an account — the privacy inbox is linked in the site footer. It reaches two people and is answered within five working days.",
      "If you are in the EU or the UK and you believe we have handled your data badly, you may complain to your national data protection authority. We would rather hear it from you first.",
    ],
    links: [
      { label: "Edit your profile", route: "profile" },
      { label: "Explore feed", route: "home" },
      { label: "Sign in or sign up", route: "signin" },
    ],
  },
];

const COOKIES = [
  {
    name: "session",
    purpose: "Holds the session token so you stay signed in.",
    lifetime: "14 days",
    category: "Essential",
  },
  {
    name: "consent",
    purpose: "Records whether you accepted or declined the notice, so it is not shown twice.",
    lifetime: "12 months",
    category: "Essential",
  },
];

const LEDGER = [
  {
    record: "users",
    fields: "email, username, display_name, bio, created_at",
    why: "Identifies your account and fills your public profile.",
    kept: "Until the account is closed",
  },
  {
    record: "users.password_hash",
    fields: "password_hash",
    why: "Checks your password at sign-in. Written once, read never.",
    kept: "Until the account is closed",
    flag: "Never returned by the API",
  },
  {
    record: "sessions",
    fields: "token, user_id, created_at, expires_at",
    why: "Keeps you signed in on this device.",
    kept: "Until expiry or sign-out",
  },
  {
    record: "posts",
    fields: "text, author_id, is_edited, created_at, updated_at",
    why: "Shows your thought in the feeds and on your profile.",
    kept: "Until you delete the post",
  },
  {
    record: "replies",
    fields: "text, post_id, author_id, created_at",
    why: "Shows your reply under the post it answers.",
    kept: "Until you delete the reply",
  },
  {
    record: "likes",
    fields: "user_id, post_id, created_at",
    why: "Counts a like once per person per post.",
    kept: "Until you unlike",
  },
  {
    record: "follows",
    fields: "follower_id, followee_id, created_at",
    why: "Builds your following feed.",
    kept: "Until you unfollow",
  },
  {
    record: "post_hashtags",
    fields: "post_id, tag",
    why: "Lists posts under a hashtag for discovery.",
    kept: "Until the post is deleted",
  },
];

const REVISIONS = [
  {
    version: "1.5",
    date: "Expected Feb 2027",
    change: "Account closure and data export, once both are built and tested.",
    status: "Planned",
  },
  {
    version: "1.4",
    date: "1 Dec 2026",
    change:
      "Added the field-level data ledger and stated that account deletion is not yet available.",
    status: "In effect",
  },
  {
    version: "1.3",
    date: "15 Sep 2026",
    change: "Session lifetime cut from 30 days to 14 days of inactivity.",
    status: "Superseded",
  },
  {
    version: "1.2",
    date: "2 Jun 2026",
    change: "Clarified that hashtags and @mentions are indexed so posts can be found.",
    status: "Superseded",
  },
  {
    version: "1.1",
    date: "11 Mar 2026",
    change: "Removed the paragraph about image uploads; the feature was cut before launch.",
    status: "Superseded",
  },
  {
    version: "1.0",
    date: "20 Jan 2026",
    change: "First published alongside the public beta.",
    status: "Superseded",
  },
];

const TABS = [
  { key: "policy", label: "Policy text" },
  { key: "ledger", label: "Data ledger" },
  { key: "log", label: "Revision history" },
];

export default function Screen() {
  const navigate = useNavigate();
  const ink = brand.primaryColor;
  const neutral = brand.neutralColor;
  const accent = brand.accentColor;
  const bg = brand.backgroundColor;
  const hair = `color-mix(in srgb, ${ink} 14%, ${bg})`;
  const faint = `color-mix(in srgb, ${ink} 5%, ${bg})`;

  const [tab, setTab] = React.useState("policy");
  const [query, setQuery] = React.useState("");
  const [roomy, setRoomy] = React.useState(false);
  const [active, setActive] = React.useState("scope");
  const [logState, setLogState] = React.useState("idle");
  const [syncedAt, setSyncedAt] = React.useState("today, 09:14");
  const sectionRefs = React.useRef({});

  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  React.useEffect(() => {
    if (logState !== "loading") return undefined;
    const t = setTimeout(() => {
      setLogState("ready");
      setSyncedAt("today, 11:42");
    }, 650);
    return () => clearTimeout(t);
  }, [logState]);

  const openTab = (key) => {
    setTab(key);
    if (key === "log" && logState === "idle") setLogState("loading");
  };

  const q = query.trim().toLowerCase();
  const matches = SECTIONS.filter((s) => {
    if (!q) return true;
    const hay = [
      s.title,
      ...(s.body || []),
      ...(s.after || []),
      ...(s.defs || []).flatMap((d) => [d.term, d.text]),
      s.note ? s.note.label + " " + s.note.text : "",
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });

  const goTo = (id) => {
    setActive(id);
    const el = sectionRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      el.focus({ preventScroll: true });
    }
  };

  const label = "text-[11px] uppercase tracking-[0.14em] font-bold";
  const proseSize = roomy
    ? { fontSize: "15px", lineHeight: 1.75 }
    : { fontSize: "13.5px", lineHeight: 1.65 };

  const focusRing =
    "focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  const META_ROWS = [
    { k: "Version", v: POLICY_META.version },
    { k: "In effect", v: POLICY_META.effective },
    { k: "Last reviewed", v: POLICY_META.reviewed },
    { k: "Reading time", v: POLICY_META.readingTime },
  ];

  return (
    <div style={{ backgroundColor: bg, color: ink, fontFamily: brand.fontBody }} className="w-full">
      {/* Masthead */}
      <header className="pb-6" style={{ borderBottom: `2px solid ${ink}` }}>
        <div className={label} style={{ color: accent }}>
          Legal / Document {POLICY_META.version}
        </div>
        <h1
          className="mt-3 text-[34px] leading-[1.1] font-bold tracking-[-0.03em]"
          style={{ fontFamily: brand.fontHeading }}
        >
          Privacy policy
        </h1>
        <p
          className="mt-3 max-w-[68ch]"
          style={{ color: neutral, fontSize: "14px", lineHeight: 1.6 }}
        >
          What this site collects when you write a thought, who can read it, how long it is kept,
          and how to reach the two people who answer the privacy inbox.
        </p>

        <dl
          className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-px"
          style={{ backgroundColor: hair }}
        >
          {META_ROWS.map((m) => (
            <div key={m.k} className="px-3 py-3" style={{ backgroundColor: bg }}>
              <dt className={label} style={{ color: neutral }}>
                {m.k}
              </dt>
              <dd className="mt-1 text-[15px] font-bold tabular-nums">{m.v}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* Tab strip */}
      <div className="mt-6">
        <Tabs tabs={TABS} active={tab} onChange={openTab} />
      </div>

      {/* ---------------- Policy text ---------------- */}
      {tab === "policy" && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-8">
          {/* Contents rail */}
          <nav aria-label="Policy contents" className="lg:sticky lg:top-4 self-start">
            <div className={label} style={{ color: neutral }}>
              Contents
            </div>
            <ul className="mt-3" style={{ borderTop: `2px solid ${ink}` }}>
              {SECTIONS.map((s) => {
                const on = active === s.id;
                return (
                  <li key={s.id} style={{ borderBottom: `1px solid ${hair}` }}>
                    <button
                      type="button"
                      onClick={() => goTo(s.id)}
                      className={`w-full min-h-[44px] flex items-start gap-3 px-2 py-3 text-left hover:bg-black/[0.04] active:bg-black/[0.08] ${focusRing}`}
                      style={{
                        backgroundColor: on ? faint : "transparent",
                        outlineColor: ink,
                        borderLeft: on ? `2px solid ${accent}` : "2px solid transparent",
                      }}
                      aria-current={on ? "true" : undefined}
                    >
                      <span
                        className="text-[11px] font-bold tabular-nums"
                        style={{ color: neutral }}
                      >
                        {s.num}
                      </span>
                      <span
                        className="text-[13px] leading-snug"
                        style={{ fontWeight: on ? 700 : 400 }}
                      >
                        {s.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Document body */}
          <div>
            {/* Controls */}
            <div
              className="flex flex-wrap items-end gap-4 pb-4"
              style={{ borderBottom: `2px solid ${ink}` }}
            >
              <div className="grow min-w-[220px]">
                <Label htmlFor="policy-search" className={label} style={{ color: neutral }}>
                  Search this policy
                </Label>
                <div
                  className="mt-1 flex items-center gap-2 px-2"
                  style={{ border: `2px solid ${ink}`, borderRadius: brand.radius }}
                >
                  <Search
                    className="w-4 h-4 shrink-0"
                    style={{ color: neutral }}
                    aria-hidden="true"
                  />
                  <Input
                    id="policy-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="cookies, retention, email"
                    className="border-0 focus:ring-0 focus:outline-none px-0 h-10 text-[13px] bg-transparent"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      title="Clear search"
                      className={`shrink-0 h-8 w-8 flex items-center justify-center hover:bg-black/[0.06] ${focusRing}`}
                      style={{ outlineColor: ink }}
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pb-1">
                <span className={label} style={{ color: neutral }}>
                  Larger text
                </span>
                <Switch
                  checked={roomy}
                  onChange={(v) => setRoomy(typeof v === "boolean" ? v : !roomy)}
                />
              </div>
            </div>

            {q && (
              <p className="mt-3 text-[12px]" style={{ color: neutral }}>
                {matches.length} of {SECTIONS.length} sections match “{query.trim()}”.
              </p>
            )}

            {matches.length === 0 ? (
              <div className="mt-6">
                <Empty
                  title="No section mentions that"
                  description="Nothing in version 1.4 matches your words. Try “cookie”, “session”, “email” or “delete”, or clear the search to read the policy in full."
                  action={
                    <Button
                      onClick={() => setQuery("")}
                      style={{ backgroundColor: ink, color: bg, borderRadius: brand.radius }}
                      className={focusRing}
                    >
                      Clear search
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="mt-6 space-y-10">
                {matches.map((s) => (
                  <section
                    key={s.id}
                    id={s.id}
                    tabIndex={-1}
                    ref={(el) => {
                      sectionRefs.current[s.id] = el;
                    }}
                    className={`scroll-mt-4 ${focusRing}`}
                    style={{ outlineColor: ink }}
                    aria-labelledby={`${s.id}-h`}
                  >
                    <div
                      className="flex items-baseline gap-4"
                      style={{ borderBottom: `2px solid ${ink}` }}
                    >
                      <span
                        className="text-[11px] font-bold tabular-nums pb-2"
                        style={{ color: accent }}
                      >
                        {s.num}
                      </span>
                      <h2
                        id={`${s.id}-h`}
                        className="pb-2 text-[20px] font-semibold tracking-[-0.02em]"
                        style={{ fontFamily: brand.fontHeading }}
                      >
                        {s.title}
                      </h2>
                    </div>

                    <div className="mt-4 space-y-3 max-w-[70ch]" style={proseSize}>
                      {(s.body || []).map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>

                    {s.defs && (
                      <dl className="mt-5" style={{ borderTop: `1px solid ${hair}` }}>
                        {s.defs.map((d) => (
                          <div
                            key={d.term}
                            className="py-3 grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)] gap-x-6 gap-y-1"
                            style={{ borderBottom: `1px solid ${hair}` }}
                          >
                            <dt className={label}>{d.term}</dt>
                            <dd className="max-w-[66ch]" style={proseSize}>
                              {d.text}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {s.table && (
                      <div
                        className="mt-5"
                        style={{ border: `2px solid ${ink}`, borderRadius: brand.radius }}
                      >
                        <Table>
                          <THead>
                            <TR style={{ borderBottom: `2px solid ${ink}` }}>
                              <TH className={label}>Cookie</TH>
                              <TH className={label}>Why it exists</TH>
                              <TH className={label}>Lifetime</TH>
                              <TH className={label}>Category</TH>
                            </TR>
                          </THead>
                          <TBody>
                            {COOKIES.map((c) => (
                              <TR key={c.name} style={{ borderBottom: `1px solid ${hair}` }}>
                                <TD className="font-bold text-[13px]">{c.name}</TD>
                                <TD className="text-[13px]" style={{ color: neutral }}>
                                  {c.purpose}
                                </TD>
                                <TD className="text-[13px] tabular-nums">{c.lifetime}</TD>
                                <TD>
                                  <Badge
                                    style={{
                                      border: `1px solid ${ink}`,
                                      borderRadius: brand.radius,
                                      backgroundColor: bg,
                                      color: ink,
                                    }}
                                  >
                                    {c.category}
                                  </Badge>
                                </TD>
                              </TR>
                            ))}
                          </TBody>
                        </Table>
                      </div>
                    )}

                    {s.after && (
                      <div className="mt-4 space-y-3 max-w-[70ch]" style={proseSize}>
                        {s.after.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                    )}

                    {s.note && (
                      <div
                        className="mt-5 p-4 flex gap-3"
                        style={{ border: `2px solid ${accent}`, borderRadius: brand.radius }}
                      >
                        <AlertCircle
                          className="w-4 h-4 mt-[2px] shrink-0"
                          style={{ color: accent }}
                          aria-hidden="true"
                        />
                        <div>
                          <div className={label} style={{ color: accent }}>
                            {s.note.label}
                          </div>
                          <p className="mt-1 max-w-[66ch]" style={proseSize}>
                            {s.note.text}
                          </p>
                        </div>
                      </div>
                    )}

                    {s.links && (
                      <div className="mt-5 flex flex-wrap gap-3">
                        {s.links.map((l) => (
                          <Button
                            key={l.route}
                            onClick={() => navigate(l.route)}
                            className={`min-h-[44px] ${focusRing}`}
                            style={{
                              backgroundColor: bg,
                              color: ink,
                              border: `2px solid ${ink}`,
                              borderRadius: brand.radius,
                              outlineColor: ink,
                            }}
                          >
                            <span className="flex items-center gap-2">
                              {l.label}
                              <ChevronRight className="w-4 h-4" aria-hidden="true" />
                            </span>
                          </Button>
                        ))}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ---------------- Data ledger ---------------- */}
      {tab === "ledger" && (
        <div className="mt-6">
          <h2
            className="text-[20px] font-semibold tracking-[-0.02em]"
            style={{ fontFamily: brand.fontHeading }}
          >
            Field-level data ledger
          </h2>
          <p className="mt-2 max-w-[70ch]" style={{ color: neutral, ...proseSize }}>
            Every record this service writes, the fields inside it, the reason it exists and the day
            it stops existing. Rows marked in the accent colour are never sent back out of the
            database.
          </p>

          <div
            className="mt-5 overflow-x-auto"
            style={{ border: `2px solid ${ink}`, borderRadius: brand.radius }}
          >
            <Table>
              <THead>
                <TR style={{ borderBottom: `2px solid ${ink}` }}>
                  <TH className={label}>Record</TH>
                  <TH className={label}>Fields</TH>
                  <TH className={label}>Why we hold it</TH>
                  <TH className={label}>Kept until</TH>
                </TR>
              </THead>
              <TBody>
                {LEDGER.map((r) => (
                  <TR key={r.record} style={{ borderBottom: `1px solid ${hair}` }}>
                    <TD className="font-bold text-[13px] align-top">
                      <span className="flex items-center gap-2">
                        {r.flag && (
                          <span
                            aria-hidden="true"
                            style={{
                              display: "inline-block",
                              width: "2px",
                              height: "14px",
                              backgroundColor: accent,
                            }}
                          />
                        )}
                        {r.record}
                      </span>
                      {r.flag && (
                        <span
                          className="mt-1 block text-[11px] font-bold uppercase tracking-[0.1em]"
                          style={{ color: accent }}
                        >
                          {r.flag}
                        </span>
                      )}
                    </TD>
                    <TD className="text-[12.5px] align-top" style={{ color: neutral }}>
                      {r.fields}
                    </TD>
                    <TD className="text-[13px] align-top">{r.why}</TD>
                    <TD className="text-[13px] align-top tabular-nums">{r.kept}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>

          <p className="mt-3 text-[12px]" style={{ color: neutral }}>
            Passwords appear in the ledger only as <span className="font-bold">password_hash</span>.
            The password you chose is written as a placeholder everywhere else in our documents:
            &lt;your-password&gt;.
          </p>
        </div>
      )}

      {/* ---------------- Revision history ---------------- */}
      {tab === "log" && (
        <div className="mt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                className="text-[20px] font-semibold tracking-[-0.02em]"
                style={{ fontFamily: brand.fontHeading }}
              >
                Revision history
              </h2>
              <p className="mt-2 max-w-[70ch]" style={{ color: neutral, ...proseSize }}>
                Every published version of this policy, newest first, with what changed in it.
              </p>
            </div>
            <div className={label} style={{ color: neutral }}>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" aria-hidden="true" />
                Synced {syncedAt}
              </span>
            </div>
          </div>

          {logState === "loading" ? (
            <div
              className="mt-5 p-6 flex items-center gap-3"
              style={{ border: `2px solid ${ink}`, borderRadius: brand.radius }}
              role="status"
              aria-live="polite"
            >
              <span
                aria-hidden="true"
                className="inline-block w-4 h-4 animate-spin"
                style={{ border: `2px solid ${hair}`, borderTopColor: ink }}
              />
              <span className="text-[13px]">Loading the revision log…</span>
            </div>
          ) : (
            <div
              className="mt-5 overflow-x-auto"
              style={{ border: `2px solid ${ink}`, borderRadius: brand.radius }}
            >
              <Table>
                <THead>
                  <TR style={{ borderBottom: `2px solid ${ink}` }}>
                    <TH className={label}>Version</TH>
                    <TH className={label}>Date</TH>
                    <TH className={label}>What changed</TH>
                    <TH className={label}>Status</TH>
                  </TR>
                </THead>
                <TBody>
                  {REVISIONS.map((r) => {
                    const current = r.status === "In effect";
                    return (
                      <TR key={r.version} style={{ borderBottom: `1px solid ${hair}` }}>
                        <TD className="font-bold text-[13px] tabular-nums align-top">
                          {r.version}
                        </TD>
                        <TD
                          className="text-[13px] tabular-nums align-top"
                          style={{ color: neutral }}
                        >
                          {r.date}
                        </TD>
                        <TD className="text-[13px] align-top">{r.change}</TD>
                        <TD className="align-top">
                          <span
                            className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-bold uppercase tracking-[0.1em]"
                            style={{
                              border: `1px solid ${current ? accent : ink}`,
                              color: current ? accent : ink,
                              borderRadius: brand.radius,
                            }}
                          >
                            {current && <Check className="w-3 h-3" aria-hidden="true" />}
                            {r.status}
                          </span>
                        </TD>
                      </TR>
                    );
                  })}
                </TBody>
              </Table>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="mt-10 pt-5" style={{ borderTop: `2px solid ${ink}` }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[12px]" style={{ color: neutral }}>
            Version {POLICY_META.version}, in effect {POLICY_META.effective}. Reviewed{" "}
            {POLICY_META.reviewed}.
          </p>
          <Button
            onClick={() => navigate("home")}
            className={`min-h-[44px] ${focusRing}`}
            style={{
              backgroundColor: ink,
              color: bg,
              border: `2px solid ${ink}`,
              borderRadius: brand.radius,
              outlineColor: ink,
            }}
          >
            <span className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to the feed
            </span>
          </Button>
        </div>
      </footer>
    </div>
  );
}
