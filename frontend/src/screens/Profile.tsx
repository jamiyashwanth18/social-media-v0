import React from "react";
import { useSearchParams } from "react-router-dom";

import { api } from "@/api/client";
import { deletePost, editPost, followUser, unfollowUser } from "@/lib/api";
import { Button, Input, Label, Textarea } from "@/lib/ui";
import { PostCard } from "@/components/PostCard";

type ProfileData = {
  username: string;
  displayName: string;
  bio?: string | null;
};

type PostData = {
  id: string;
  authorId?: string;
  content: string;
  createdAt: string;
  likeCount: number;
  replyCount: number;
  repostCount: number;
  edited?: boolean;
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

  const [editingPostId, setEditingPostId] = React.useState<string | null>(null);
  const [postDraft, setPostDraft] = React.useState("");
  const [postSaving, setPostSaving] = React.useState(false);

  const [deletingPostId, setDeletingPostId] = React.useState<string | null>(null);
  const [confirmingDeletePostId, setConfirmingDeletePostId] = React.useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);

  const [isFollowing, setIsFollowing] = React.useState(false);
  const [followBusy, setFollowBusy] = React.useState(false);
  const [followError, setFollowError] = React.useState("");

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
      setIsFollowing(false);
      setFollowError("");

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
      const me = meResult.data as unknown as { id?: string; username?: string } | undefined;
      setIsOwner(Boolean(me?.username) && me?.username === profileResult.data.username);
      setCurrentUserId(me?.id ?? null);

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

  function openPostEdit(post: PostData) {
    setEditingPostId(post.id);
    setPostDraft(post.content);
  }

  function cancelPostEdit() {
    setEditingPostId(null);
    setPostDraft("");
  }

  function confirmDeletePost(postId: string) {
    setConfirmingDeletePostId(postId);
  }

  function cancelDeletePost() {
    setConfirmingDeletePostId(null);
  }

  async function performDeletePost(postId: string) {
    setDeletingPostId(postId);
    try {
      await deletePost(postId);
      setPosts((current) => current.filter((post) => post.id !== postId));
      setConfirmingDeletePostId(null);
    } finally {
      setDeletingPostId(null);
    }
  }

  async function savePostEdit(postId: string) {
    setPostSaving(true);
    try {
      const updated = await editPost(postId, postDraft);
      setPosts((current) =>
        current.map((post) =>
          post.id === postId ? { ...post, content: updated.content, edited: updated.edited } : post,
        ),
      );
      setEditingPostId(null);
    } finally {
      setPostSaving(false);
    }
  }

  async function toggleFollow() {
    if (!profile) return;
    setFollowBusy(true);
    setFollowError("");
    try {
      if (isFollowing) {
        await unfollowUser(profile.username);
        setIsFollowing(false);
      } else {
        await followUser(profile.username);
        setIsFollowing(true);
      }
    } catch (error) {
      setFollowError(error instanceof Error ? error.message : "Could not update follow status.");
    } finally {
      setFollowBusy(false);
    }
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

      {!isOwner ? (
        <>
          <Button
            type="button"
            data-testid="profile-follow-button"
            onClick={() => void toggleFollow()}
            disabled={followBusy}
          >
            {isFollowing ? "Unfollow" : "Follow"}
          </Button>
          {followError ? <p data-testid="profile-follow-error">{followError}</p> : null}
        </>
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
            {editingPostId === post.id ? (
              <div data-testid="profile-post-edit-form">
                <Textarea
                  data-testid="profile-post-edit-textarea"
                  value={postDraft}
                  onChange={(event) => setPostDraft(event.target.value)}
                />
                <Button
                  type="button"
                  data-testid="profile-post-save-button"
                  onClick={() => void savePostEdit(post.id)}
                  disabled={postSaving}
                >
                  {"Save"}
                </Button>
                <Button type="button" variant="secondary" onClick={cancelPostEdit}>
                  {"Cancel"}
                </Button>
              </div>
            ) : (
              <>
                <span data-testid="profile-post-content">{post.content}</span>
                {post.edited ? <span data-testid="profile-post-edited">{"Edited"}</span> : null}
                <PostCard
                  post={{
                    id: post.id,
                    author: {
                      id: post.authorId ?? null,
                      username: profile.username,
                      displayName: profile.displayName,
                    },
                    content: post.content,
                    createdAt: post.createdAt,
                    likeCount: post.likeCount,
                    replyCount: post.replyCount,
                    edited: post.edited,
                  }}
                  currentUserId={currentUserId}
                />
                {currentUserId != null && post.authorId === currentUserId ? (
                  <>
                    <Button
                      type="button"
                      data-testid="profile-post-edit-button"
                      onClick={() => openPostEdit(post)}
                    >
                      {"Edit"}
                    </Button>
                    {confirmingDeletePostId === post.id ? (
                      <div data-testid="profile-post-delete-confirm">
                        <span>{"Delete this post? This can't be undone."}</span>
                        <Button
                          type="button"
                          data-testid="profile-post-delete-confirm-button"
                          onClick={() => void performDeletePost(post.id)}
                          disabled={deletingPostId === post.id}
                        >
                          {"Confirm delete"}
                        </Button>
                        <Button type="button" variant="secondary" onClick={cancelDeletePost}>
                          {"Cancel"}
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        data-testid="profile-post-delete-button"
                        onClick={() => confirmDeletePost(post.id)}
                      >
                        {"Delete"}
                      </Button>
                    )}
                  </>
                ) : null}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
