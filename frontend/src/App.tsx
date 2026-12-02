import { NavLink, Navigate, Outlet, Route, Routes } from "react-router-dom";

import Signin from "@/screens/Signin";
import Home from "@/screens/Home";
import PostDetail from "@/screens/PostDetail";
import Profile from "@/screens/Profile";
import Hashtag from "@/screens/Hashtag";
import PrivacyPolicy from "@/screens/PrivacyPolicy";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
function Shell() {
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
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/signin" element={<Signin />} />
      <Route element={<Shell />}>
        <Route path="/home" element={<Home />} />
        <Route path="/post-detail" element={<PostDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/hashtag" element={<Hashtag />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      </Route>
      <Route path="*" element={<Navigate to="/signin" replace />} />
    </Routes>
  );
}
