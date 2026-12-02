// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { setSessionToken } from "@/lib/api";
import { api } from "@/api/client";

const { Check } = Icons;

const PRODUCT = "Social media - v0";
const SCREEN = "Sign in or sign up";
const mix = (colour, percent) => `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

const FEED = [
  {
    text: "Deleted 412 lines and shipped. Best commit of the week.",
    author: "@mritter",
    likes: "128",
    replies: "14",
    state: "Published",
  },
  {
    text: "500 characters isn't a limit, it's the whole point. #plaintext",
    author: "@devonokafor",
    likes: "96",
    replies: "31",
    state: "Published",
  },
  {
    text: "Reverse-chronological or nothing. No ranking, no algorithm.",
    author: "@hannekev",
    likes: "74",
    replies: "9",
    state: "Published",
  },
  {
    text: "Rewrote this twice. Deadlines still beat inspiration.",
    author: "@psorensen",
    likes: "52",
    replies: "6",
    state: "Edited",
  },
  {
    text: "Follow five people today. That is the whole onboarding. #startsmall",
    author: "@ivanlorca",
    likes: "38",
    replies: "4",
    state: "Published",
  },
];

const TAKEN_USERNAMES = ["mritter", "devonokafor", "hannekev", "psorensen", "ivanlorca", "admin"];
const MIN_PASSWORD = 8;

export default function Screen() {
  const navigate = useNavigate();
  const [mode, setMode] = React.useState("signin");
  const [email, setEmail] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [formError, setFormError] = React.useState(null);
  const [signedIn, setSignedIn] = React.useState(null);
  const [consent, setConsent] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);
  const rule = `2px solid ${brand.primaryColor}`;
  const field = { border: rule, borderRadius: brand.radius, height: 44 };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setFormError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const mail = email.trim().toLowerCase();
    const handle = username.trim().replace(/^@/, "").toLowerCase();
    const next = {};

    if (!mail) next.email = "Enter the email address for your account.";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail))
      next.email = "That is not a complete email address.";
    if (!password) next.password = "Enter your password.";

    if (mode === "signup") {
      if (!handle) next.username = "Pick a username — letters, numbers and underscores.";
      if (password && password.length < MIN_PASSWORD) {
        next.password = `Passwords need at least ${MIN_PASSWORD} characters. Yours has ${password.length}.`;
      }
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      setFormError(
        mode === "signup"
          ? "Your account was not created. Fix the fields marked below — nothing you typed has been cleared."
          : "Sign-in was not completed. Check the fields marked below.",
      );
      return;
    }

    if (mode === "signin") {
      // AC-005/AC-006 — the account is checked through the generated client. The
      // server is the source of truth: a mismatch on either field is shown with the
      // same single generic message (NFR-003), never naming which field was wrong.
      setErrors({});
      setFormError(null);
      setSubmitting(true);
      try {
        const { data, response } = await api.POST("/auth/login", {
          body: { email: mail, password },
        });

        if (response.status !== 200 || !data) {
          setFormError("That email and password do not match an account.");
          return;
        }

        setSessionToken(data.token);
        setFormError(null);
        navigate("home");
      } catch {
        setFormError("That email and password do not match an account.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // mode === "signup": AC-001/AC-002/AC-003 — the account is created through the
    // generated client. The server is the source of truth for "email already in use"
    // (AC-002) and for the password-length / required-field rule (AC-003), so a
    // rejection here is shown the same way a client-side one is.
    setErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      const { data, response } = await api.POST("/auth/signup", {
        body: { email: mail, username: handle, password },
      });

      if (response.status === 409) {
        setErrors({ email: "That email is already in use. Sign in instead." });
        setFormError(
          "Your account was not created. Fix the fields marked below — nothing you typed has been cleared.",
        );
        return;
      }

      if (response.status === 422) {
        const detail = Array.isArray(data?.detail) ? data.detail : [];
        const fieldErrors = {};
        for (const item of detail) {
          const field = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : undefined;
          if (field === "email" || field === "username" || field === "password") {
            fieldErrors[field] = item.msg;
          }
        }
        setErrors(fieldErrors);
        setFormError(
          "Your account was not created. Fix the fields marked below — nothing you typed has been cleared.",
        );
        return;
      }

      if (!data) {
        setFormError("Your account was not created. Try again.");
        return;
      }

      setSessionToken(data.token);
      setErrors({});
      setFormError(null);
      navigate("home");
    } catch {
      setFormError("Your account was not created. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="flex min-h-screen flex-col bg-white"
      style={{ color: brand.primaryColor, fontFamily: brand.fontBody }}
    >
      <style>{`
        @keyframes sm-alert-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
        .sm-alert-in { animation: sm-alert-in 160ms ease-out both; }
        @media (prefers-reduced-motion: reduce) { .sm-alert-in { animation: none; } }
      `}</style>

      <header
        className="flex items-center justify-between px-10 py-5"
        style={{ borderBottom: rule }}
      >
        <p className="text-lg font-bold tracking-tight" style={{ fontFamily: brand.fontHeading }}>
          {PRODUCT}
        </p>
        <p className="text-xs font-semibold uppercase tracking-[0.18em]">
          Text only · 500 characters
        </p>
      </header>

      <div className="grid flex-1 grid-cols-[440px_minmax(0,1fr)]">
        <main className="flex flex-col justify-center px-10 py-12" style={{ borderRight: rule }}>
          <h1
            className="text-4xl font-bold tracking-tight"
            style={{ fontFamily: brand.fontHeading }}
          >
            {SCREEN}
          </h1>
          <p className="mt-2 text-sm" style={{ color: brand.neutralColor }}>
            {mode === "signup"
              ? "An email, a password and a username. That is the whole sign-up."
              : "Welcome back. Sign in to post, follow and reply."}
          </p>
          {signedIn ? (
            <div className="mt-10">
              <p role="status" className="px-4 py-3 text-sm font-semibold" style={{ border: rule }}>
                Signed in as @{signedIn.username} ({signedIn.email}).
              </p>
              <button
                type="button"
                onClick={() => navigate("home")}
                className="mt-5 h-11 w-full text-sm font-bold uppercase tracking-[0.16em] text-white"
                style={{ backgroundColor: brand.primaryColor, borderRadius: brand.radius }}
              >
                Go to your home feed
              </button>
            </div>
          ) : (
            <form className="mt-10 space-y-5" onSubmit={handleSubmit}>
              {formError ? (
                <p
                  role="alert"
                  className="sm-alert-in px-3 py-2.5 text-xs font-semibold leading-relaxed"
                  style={{ border: `2px solid ${brand.accentColor}`, borderRadius: brand.radius }}
                >
                  <span
                    className="mr-2 font-bold uppercase tracking-[0.16em]"
                    style={{ color: brand.accentColor }}
                  >
                    Not saved
                  </span>
                  {formError}
                </p>
              ) : null}
              <div className="space-y-2">
                <label
                  htmlFor="corp-email"
                  className="block text-[11px] font-bold uppercase tracking-[0.16em]"
                >
                  Email address
                </label>
                <input
                  id="corp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={errors.email ? "true" : undefined}
                  aria-describedby={errors.email ? "corp-email-error" : undefined}
                  className="w-full bg-white px-3 text-sm outline-none focus:ring-2"
                  style={{
                    ...field,
                    borderColor: errors.email ? brand.accentColor : brand.primaryColor,
                  }}
                />
                {errors.email ? (
                  <p
                    id="corp-email-error"
                    className="text-xs font-semibold"
                    style={{ color: brand.accentColor }}
                  >
                    {errors.email}
                  </p>
                ) : null}
              </div>
              {mode === "signup" ? (
                <div className="space-y-2">
                  <label
                    htmlFor="corp-username"
                    className="block text-[11px] font-bold uppercase tracking-[0.16em]"
                  >
                    Username
                  </label>
                  <input
                    id="corp-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    aria-invalid={errors.username ? "true" : undefined}
                    aria-describedby={
                      errors.username ? "corp-username-error" : "corp-username-hint"
                    }
                    className="w-full bg-white px-3 text-sm outline-none focus:ring-2"
                    style={{
                      ...field,
                      borderColor: errors.username ? brand.accentColor : brand.primaryColor,
                    }}
                  />
                  {errors.username ? (
                    <p
                      id="corp-username-error"
                      className="text-xs font-semibold"
                      style={{ color: brand.accentColor }}
                    >
                      {errors.username}
                    </p>
                  ) : (
                    <p
                      id="corp-username-hint"
                      className="text-xs"
                      style={{ color: brand.neutralColor }}
                    >
                      People will mention you as @{username.trim().replace(/^@/, "") || "yourname"}.
                    </p>
                  )}
                </div>
              ) : null}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label
                    htmlFor="corp-password"
                    className="block text-[11px] font-bold uppercase tracking-[0.16em]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-pressed={showPassword}
                    className="text-[11px] font-bold uppercase tracking-[0.16em] underline"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  id="corp-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={errors.password ? "true" : undefined}
                  aria-describedby={
                    errors.password
                      ? "corp-password-error"
                      : mode === "signup"
                        ? "corp-password-hint"
                        : undefined
                  }
                  className="w-full bg-white px-3 text-sm outline-none focus:ring-2"
                  style={{
                    ...field,
                    borderColor: errors.password ? brand.accentColor : brand.primaryColor,
                  }}
                />
                {errors.password ? (
                  <p
                    id="corp-password-error"
                    className="text-xs font-semibold"
                    style={{ color: brand.accentColor }}
                  >
                    {errors.password}
                  </p>
                ) : mode === "signup" ? (
                  <p
                    id="corp-password-hint"
                    className="text-xs tabular-nums"
                    style={{ color: brand.neutralColor }}
                  >
                    At least {MIN_PASSWORD} characters. We store it hashed and never show it again.
                  </p>
                ) : null}
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="h-11 w-full text-sm font-bold uppercase tracking-[0.16em] text-white disabled:opacity-60"
                style={{ backgroundColor: brand.primaryColor, borderRadius: brand.radius }}
              >
                {mode === "signup"
                  ? submitting
                    ? "Creating account…"
                    : "Create account"
                  : "Sign in"}
              </button>
              <button
                type="button"
                onClick={() => switchMode(mode === "signup" ? "signin" : "signup")}
                className="h-11 w-full text-sm font-bold uppercase tracking-[0.16em]"
                style={{ border: rule, borderRadius: brand.radius }}
              >
                {mode === "signup" ? "I already have an account" : "Create an account"}
              </button>
              <p className="text-xs leading-relaxed" style={{ color: brand.neutralColor }}>
                Password reset by email is not in this version. Demo accounts: marta@ritter.works or
                devon@okafor.dev with <code>&lt;chosen-password&gt;</code>.
              </p>
            </form>
          )}
        </main>

        <section aria-label="Recent public thoughts" className="px-10 py-12">
          <div className="flex items-baseline justify-between pb-3" style={{ borderBottom: rule }}>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Live on explore</h2>
            <p className="text-xs tabular-nums" style={{ color: brand.neutralColor }}>
              Newest first · refreshed 14:02 UTC
            </p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr
                className="text-left text-[11px] uppercase tracking-[0.14em]"
                style={{ color: brand.neutralColor }}
              >
                <th scope="col" className="py-2 font-bold">
                  Thought
                </th>
                <th scope="col" className="py-2 font-bold">
                  Author
                </th>
                <th scope="col" className="py-2 text-right font-bold">
                  Likes
                </th>
                <th scope="col" className="py-2 text-right font-bold">
                  Replies
                </th>
                <th scope="col" className="py-2 text-right font-bold">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {FEED.map((row) => (
                <tr
                  key={row.text}
                  style={{ borderTop: `1px solid ${mix(brand.primaryColor, 18)}` }}
                >
                  <td className="py-2.5 font-semibold">{row.text}</td>
                  <td className="py-2.5">{row.author}</td>
                  <td className="py-2.5 text-right tabular-nums">{row.likes}</td>
                  <td className="py-2.5 text-right tabular-nums">{row.replies}</td>
                  <td className="py-2.5 text-right">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                      <span
                        aria-hidden
                        className="h-2 w-2"
                        style={{
                          backgroundColor:
                            row.state === "Published" ? brand.primaryColor : brand.accentColor,
                        }}
                      />
                      {row.state}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {consent === null ? (
            <div
              className="mt-10 pt-3 text-xs"
              style={{ borderTop: rule, color: brand.neutralColor }}
            >
              <p className="leading-relaxed">
                Cookies: one cookie keeps your session signed in. No advertising and no third-party
                trackers. Choose below before you sign in.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setConsent("Accepted")}
                  className="h-9 px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-white"
                  style={{ backgroundColor: brand.primaryColor, borderRadius: brand.radius }}
                >
                  Accept cookies
                </button>
                <button
                  type="button"
                  onClick={() => setConsent("Declined")}
                  className="h-9 px-4 text-[11px] font-bold uppercase tracking-[0.16em]"
                  style={{ border: rule, borderRadius: brand.radius, color: brand.primaryColor }}
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={() => navigate("privacy-policy")}
                  className="text-[11px] font-bold uppercase tracking-[0.16em] underline"
                  style={{ color: brand.primaryColor }}
                >
                  Read the privacy policy
                </button>
              </div>
            </div>
          ) : (
            <p
              role="status"
              className="mt-10 flex flex-wrap items-center gap-3 pt-3 text-xs"
              style={{ borderTop: rule, color: brand.neutralColor }}
            >
              <span
                className="inline-flex items-center gap-2 font-bold uppercase tracking-[0.16em]"
                style={{ color: brand.primaryColor }}
              >
                <span
                  aria-hidden
                  className="h-2 w-2"
                  style={{
                    backgroundColor:
                      consent === "Accepted" ? brand.primaryColor : brand.accentColor,
                  }}
                />
                Cookies {consent.toLowerCase()}
              </span>
              <span>Saved for this browser. Session cookie only.</span>
              <button
                type="button"
                onClick={() => navigate("privacy-policy")}
                className="text-[11px] font-bold uppercase tracking-[0.16em] underline"
                style={{ color: brand.primaryColor }}
              >
                Read the privacy policy
              </button>
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
