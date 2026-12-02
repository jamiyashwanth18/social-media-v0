import React from "react";
import { useSearchParams } from "react-router-dom";

import { api } from "@/api/client";
import { Button, Input, Label, Textarea } from "@/lib/ui";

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

const BIO_TOO_LONG_MESSAGE = "Bio must be 160 characters or fewer";

export default function Screen() {
  const [searchParams] = useSearchParams();
  const username = searchParams.get("username") ?? "";

  const [profile, setProfile] = React.useState<ProfileData | null>(null);
  const [posts, setPosts] = React.useState<PostData[]>([]);
  const [notFound, setNotFound] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [isOwner, setIsOwner] = React.useState(false);

  const [editing, setEditing] = React.useState(false);
  const [displayName, setDisplayName] = React.useState("");
  const [bio, setBio] = React.useState("");
  const [bioError, setBioError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setNotFound(false);
      setProfile(null);
      setPosts([]);
      setIsOwner(false);
      setEditing(false);
      setBioError("");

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

      const meResult = await api.GET("/auth/me");
      if (cancelled) return;
      const me = meResult.data as unknown as { username?: string } | undefined;
      setIsOwner(Boolean(me?.username) && me?.username === profileResult.data.username);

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

  function openEdit() {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setBio(profile.bio ?? "");
    setBioError("");
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setBioError("");
  }

  async function saveEdit() {
    setSaving(true);
    setBioError("");

    const result = await api.PATCH("/users/me", {
      body: { displayName, bio },
    });

    setSaving(false);

    if (result.response.status === 422 || !result.data) {
      setBioError(BIO_TOO_LONG_MESSAGE);
      return;
    }

    setProfile(result.data);
    setEditing(false);
  }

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

      {isOwner && !editing ? (
        <Button type="button" data-testid="profile-edit-button" onClick={openEdit}>
          {"Edit profile"}
        </Button>
      ) : null}

      {isOwner && editing ? (
        <div data-testid="profile-edit-form">
          <Label htmlFor="profile-edit-display-name">{"Display name"}</Label>
          <Input
            id="profile-edit-display-name"
            data-testid="profile-edit-display-name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />

          <Label htmlFor="profile-edit-bio">{"Bio"}</Label>
          <Textarea
            id="profile-edit-bio"
            data-testid="profile-edit-bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
          />

          {bioError ? <p data-testid="profile-bio-error">{bioError}</p> : null}

          <Button
            type="button"
            data-testid="profile-save-button"
            onClick={() => void saveEdit()}
            disabled={saving}
          >
            {"Save"}
          </Button>
          <Button type="button" variant="secondary" onClick={cancelEdit}>
            {"Cancel"}
          </Button>
        </div>
      ) : null}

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
