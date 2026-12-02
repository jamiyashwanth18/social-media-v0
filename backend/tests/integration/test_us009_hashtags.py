"""US-009.4: Links, mentions and hashtags integration tests (AC-022, AC-023, AC-024)
for POST /posts, GET /posts/{id} and GET /hashtags/{tag}/posts, named with their test
case IDs.

The API spec's PostOut has only a plain `content` field: it defines no separate field
for a rendered link, mention or hashtag. These tests read the rendering off `content`
itself (looking for an anchor around the recognised text), which is the only place the
contract could show it; see each test's note when that assumption cannot be confirmed.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient

from tests.api_checks import expect, values


def _signup(client: TestClient, username: str) -> TestClient:
    """A fresh account with this exact username, signed in."""
    email = f"{username}-{uuid4().hex[:8]}@example.com"
    pw = secrets.token_urlsafe(16)
    body = expect(
        client.post(
            "/auth/signup",
            json={"email": email, "username": username, "password": pw},
        ),
        200,
    )
    signed_in = TestClient(client.app)
    signed_in.headers["Authorization"] = f"Bearer {body['token']}"
    return signed_in


def test_tc063_url_in_post_text_is_recognised_as_a_link(client: TestClient) -> None:
    alice = _signup(client, "alice063")
    text = "Check out https://example.com for details"

    created = expect(alice.post("/posts", json={"content": text}), 201)
    assert created["content"] == text or "https://example.com" in created["content"]

    fetched = expect(client.get(f"/posts/{created['id']}"), 200)
    rendered = fetched["content"]
    assert "https://example.com" in rendered
    assert 'href="https://example.com"' in rendered, (
        "the post's content should show https://example.com as a clickable link "
        f"(an anchor around the URL), got: {rendered!r}"
    )


def test_tc065_mention_of_an_existing_username_becomes_a_profile_link(
    client: TestClient,
) -> None:
    carol = _signup(client, "carol88")
    assert carol  # carol88's account exists before the mentioning post is made

    alice = _signup(client, "alice065")
    text = "Great meeting @carol88 today!"

    created = expect(alice.post("/posts", json={"content": text}), 201)
    assert "@carol88" in created["content"]

    fetched = expect(client.get(f"/posts/{created['id']}"), 200)
    rendered = fetched["content"]
    assert "@carol88" in rendered
    assert 'href="/users/carol88"' in rendered or 'href="/carol88"' in rendered, (
        f"the mention @carol88 should be shown as a link to carol88's profile, got: {rendered!r}"
    )


def test_tc066_mention_of_a_nonexistent_username_stays_plain_text(
    client: TestClient,
) -> None:
    alice = _signup(client, "alice066")
    text = "Hello @nouser123 are you there?"

    created = expect(alice.post("/posts", json={"content": text}), 201)
    fetched = expect(client.get(f"/posts/{created['id']}"), 200)
    rendered = fetched["content"]

    assert "@nouser123" in rendered
    assert "<a " not in rendered, (
        "the mention @nouser123 has no matching account and so must stay plain "
        f"text, not a link, got: {rendered!r}"
    )


def test_tc068_hashtag_posts_are_listed_reverse_chronologically(
    client: TestClient,
) -> None:
    alice = _signup(client, "alice068")

    post_a = expect(alice.post("/posts", json={"content": "Loving the #sunrise this morning"}), 201)
    post_b = expect(
        alice.post("/posts", json={"content": "Another #sunrise photo from yesterday"}), 201
    )

    body = expect(client.get("/hashtags/sunrise/posts"), 200)
    posts = body["posts"]
    ids = values(posts, "id")
    assert post_a["id"] in ids
    assert post_b["id"] in ids
    assert ids.index(post_b["id"]) < ids.index(post_a["id"]), (
        "post B was created after post A and so must be listed first"
    )


def test_tc069_hashtag_with_no_posts_returns_an_empty_list(client: TestClient) -> None:
    body = expect(client.get("/hashtags/obscuretag123/posts"), 200)
    assert body["posts"] == []


def test_tc071_deleted_post_with_a_hashtag_is_excluded_from_the_hashtag_list(
    client: TestClient,
) -> None:
    alice = _signup(client, "alice071")
    text = "Watching the #sunrise fade away"

    created = expect(alice.post("/posts", json={"content": text}), 201)
    post_id = created["id"]

    delete_response = alice.delete(f"/posts/{post_id}")
    assert delete_response.status_code in (200, 204), delete_response.text

    body = expect(client.get("/hashtags/sunrise/posts"), 200)
    posts = body["posts"]
    assert post_id not in values(posts, "id")
    assert text not in values(posts, "content")
