import React from "react";
import { NavLink, Navigate, Outlet, Route, Routes } from "react-router-dom";

import Signin from "@/screens/Signin";
import Home from "@/screens/Home";
import PostDetail from "@/screens/PostDetail";
import Profile from "@/screens/Profile";
import Hashtag from "@/screens/Hashtag";
import PrivacyPolicy from "@/screens/PrivacyPolicy";
import ConsentBanner from "@/components/ConsentBanner";
import { api } from "@/api/client";
import { clearSessionToken, hasSessionToken } from "@/lib/api";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
//
// AC-007/AC-008: no account-only page renders without a session the server still
// accepts. With no token at all, the redirect to sign-in is immediate. With a
// token, /auth/me confirms it is still good before anything behind the menu is
// shown — a token whose expiry has been reached without activity is rejected the
// same way, so the user lands back on sign-in and must sign in again.
function Shell() {
  const [checked, setChecked] = React.useState(false);
  const [authorized, setAuthorized] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    if (!hasSessionToken()) {
      setAuthorized(false);
      setChecked(true);
      return undefined;
    }

    (async () => {
      try {
        const { response } = await api.GET("/auth/me");
        if (cancelled) return;
        if (response.status === 401) {
          clearSessionToken();
          setAuthorized(false);
        } else {
          setAuthorized(true);
        }
      } catch {
        if (!cancelled) setAuthorized(false);
      } finally {
        if (!cancelled) setChecked(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!checked) return null;
  if (!authorized) return <Navigate to="/signin" replace />;

  return (
    <div className="flex min-h-screen">
      <aside
        className="w-56 shrink-0 border-r p-4"
        style={{
          backgroundColor: "var(--brand-surface)",
          borderColor: "var(--brand-border)",
        }}
      >
        <p
          className="mb-4 px-3 text-sm font-semibold"
          style={{ fontFamily: "var(--brand-font-heading)" }}
        >
          {"Social media - v0"}
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/home" className={navLinkClass}>
            {"Home feed"}
          </NavLink>
          <NavLink to="/post-detail" className={navLinkClass}>
            {"Post"}
          </NavLink>
          <NavLink to="/profile" className={navLinkClass}>
            {"Profile"}
          </NavLink>
          <NavLink to="/hashtag" className={navLinkClass}>
            {"Hashtag"}
          </NavLink>
          <NavLink to="/privacy-policy" className={navLinkClass}>
            {"Privacy policy"}
          </NavLink>
        </nav>
        {/* AC-042: this link also works outside the Shell, since the route
            is public and does not depend on this sidebar being mounted. */}
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ConsentBanner />
      <Routes>
        <Route path="/signin" element={<Signin />} />
        {/* AC-042: reachable from anywhere on the site, signed in or not, so it
          renders outside the authenticated Shell rather than behind the
          session check that gates the other screens. */}
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route element={<Shell />}>
          <Route path="/home" element={<Home />} />
          <Route path="/post-detail" element={<PostDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/hashtag" element={<Hashtag />} />
        </Route>
        <Route path="*" element={<Navigate to="/signin" replace />} />
      </Routes>
    </>
  );
}
