// Shared post-text linkifier (AC-022, AC-023, AC-024): turns a URL into a clickable
// external link, an @mention into a link to that user's profile, and a #hashtag into
// a link to the Hashtag screen for that tag. Used wherever post text is rendered.
import React from "react";
import { useNavigate as useRouterNavigate } from "react-router-dom";

import { toPath } from "@/lib/navigate";

const TOKEN = /(https?:\/\/[^\s]+|@[A-Za-z0-9_.]+|#[A-Za-z0-9_]+)/g;

export function PostText({ text }: { text: string }): React.ReactElement {
  const navigate = useRouterNavigate();
  const parts = String(text ?? "").split(TOKEN);

  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;

        if (/^https?:\/\//.test(part)) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 break-all"
            >
              {part}
            </a>
          );
        }

        if (part.charAt(0) === "@") {
          return (
            <button
              key={i}
              type="button"
              onClick={() => navigate(toPath("profile"))}
              className="font-semibold underline underline-offset-2"
            >
              {part}
            </button>
          );
        }

        if (part.charAt(0) === "#") {
          const tag = part.slice(1).toLowerCase();
          return (
            <button
              key={i}
              type="button"
              onClick={() => navigate(`${toPath("hashtag")}?tag=${encodeURIComponent(tag)}`)}
              className="font-semibold underline underline-offset-2"
            >
              {part}
            </button>
          );
        }

        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
}
