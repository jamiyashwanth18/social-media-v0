import React from "react";
import { useSearchParams } from "react-router-dom";

import { api } from "@/api/client";

type ProfileData = {
  username: string;
  displayName: string;
  bio?: string | null;
};

type PostData = {
  id: string;
  content: string;
  createdAt: string;
  likeCount: number;
  replyCount: number;
  repostCount: number;
};

export default function Screen() {
  const [searchParams] = useSearchParams();
  const username = searchParams.get("username") ?? "";

  const [profile, setProfile] = React.useState<ProfileData | null>(null);
  const [posts, setPosts] = React.useState<PostData[]>([]);
  const [notFound, setNotFound] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setNotFound(false);
      setProfile(null);
      setPosts([]);

      if (!username) {
        setLoading(false);
        return;
      }

      const profileResult = await api.GET("/users/{username}", {
        params: { path: { username } },
      });
      if (cancelled) return;

      if (profileResult.response.status === 404 || !profileResult.data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setProfile(profileResult.data);

      const postsResult = await api.GET("/users/{username}/posts", {
        params: { path: { username } },
      });
      if (cancelled) return;

      setPosts(postsResult.data ?? []);
      setLoading(false);
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [username]);

  if (loading) {
    return (
      <div data-testid="profile-loading" aria-busy="true" aria-live="polite">
        Loading profile…
      </div>
    );
  }

  if (notFound) {
    return <div data-testid="profile-not-found">User not found</div>;
  }

  if (!profile) {
    return null;
  }

  return (
    <div>
      <h1 data-testid="profile-username">@{profile.username}</h1>
      <h2 data-testid="profile-display-name">{profile.displayName}</h2>
      {profile.bio ? <p data-testid="profile-bio">{profile.bio}</p> : null}

      <ul data-testid="profile-posts">
        {posts.map((post) => (
          <li key={post.id} data-testid="profile-post">
            {post.content}
          </li>
        ))}
      </ul>
    </div>
  );
}
