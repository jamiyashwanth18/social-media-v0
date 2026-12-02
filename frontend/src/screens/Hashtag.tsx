// Hashtag screen (AC-024): the reverse-chronological list of public posts containing
// a hashtag, reached by clicking a #hashtag wherever post text is rendered.
import React from "react";
import { useSearchParams } from "react-router-dom";

import * as UI from "@/lib/ui";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { getHashtagPosts } from "@/lib/api";
import { PostText } from "@/lib/postText";

const { Avatar, Empty } = UI;

export default function Screen() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tag = (searchParams.get("tag") || "").trim();

  const [status, setStatus] = React.useState<"loading" | "ready" | "error">("loading");
  const [posts, setPosts] = React.useState<
    Array<{
      id: string;
      author_id: string;
      author_username: string;
      content: string;
      created_at: string;
    }>
  >([]);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setErrorMessage(null);
    getHashtagPosts(tag)
      .then((data) => {
        if (cancelled) return;
        setPosts(data as never);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMessage(err instanceof Error ? err.message : "Could not load this hashtag.");
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [tag]);

  const ink = brand.primaryColor;
  const paper = brand.backgroundColor;
  const muted = brand.neutralColor;

  const labelCls = "text-[11px] font-bold uppercase tracking-[0.16em]";

  return (
    <div
      className="min-h-full px-4 py-8 sm:px-6"
      style={{ backgroundColor: paper, color: ink, fontFamily: brand.fontBody }}
    >
      <p className={labelCls} style={{ color: muted }}>
        Hashtag · public posts
      </p>
      <h1
        className="mt-1 text-[32px] font-bold leading-none tracking-[-0.03em]"
        style={{ fontFamily: brand.fontHeading }}
      >
        #{tag || "—"}
      </h1>

      {status === "loading" ? (
        <p className="mt-6 text-[13px]" style={{ color: muted }} data-testid="hashtag-loading">
          Loading posts for #{tag}…
        </p>
      ) : status === "error" ? (
        <p className="mt-6 text-[13px]" style={{ color: ink }} data-testid="hashtag-error">
          {errorMessage}
        </p>
      ) : posts.length === 0 ? (
        <div className="mt-6" data-testid="hashtag-empty">
          <Empty title="No posts yet" description={`Nobody has posted with #${tag} yet.`} />
        </div>
      ) : (
        <ul className="mt-6 divide-y" style={{ borderColor: ink }} data-testid="hashtag-posts">
          {posts.map((post) => (
            <li key={post.id} className="py-4">
              <div className="flex items-center gap-2">
                <Avatar name={post.author_username} className="h-8 w-8" />
                <button
                  type="button"
                  onClick={() => navigate("profile")}
                  className="font-semibold underline underline-offset-2"
                  style={{ color: ink }}
                >
                  @{post.author_username}
                </button>
              </div>
              <p className="mt-2 max-w-[68ch] text-[15px] leading-[1.55]" style={{ color: ink }}>
                <PostText text={post.content} />
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
