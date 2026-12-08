"""US-011.4: Following feed integration tests (AC-027, AC-028) for GET /feed/following,
named with their test case IDs.

Follow relationships are made through POST /follows/{username} (US-013, built the same
sprint this story depends on per the approved architecture and sprint plan); the
generated client at the time of writing has not caught up with it yet, but it is the
only way the API lets a signed-in user follow another one, so the test cases' "Alice
follows bob and carol" precondition is made through it.

The test cases give clock times for each post (09:00, 09:30, 10:00, 11:00 on 8 Dec
2026); the API has no way to set a post's createdAt directly, so each post is created
through POST /posts in that same order instead, which produces the same
reverse-chronological ordering the cases check.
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


def test_tc090_following_feed_returns_only_followed_users_posts_newest_first(
    client: TestClient,
) -> None:
    alice = _signup(client, "alice090")
    bob = _signup(client, "bob090")
    carol = _signup(client, "carol090")
    dave = _signup(client, "dave090")

    # Created in clock order: Bob 09:00, Carol 09:30, Bob 10:00, Dave 11:00.
    bob_first = expect(bob.post("/posts", json={"content": "Bob's first post"}), 201)
    carol_post = expect(carol.post("/posts", json={"content": "Carol's post"}), 201)
    bob_second = expect(bob.post("/posts", json={"content": "Bob's second post"}), 201)
    dave_post = expect(dave.post("/posts", json={"content": "Dave's post"}), 201)

    expect(alice.post("/follows/bob090"), 200)
    expect(alice.post("/follows/carol090"), 200)

    body = expect(alice.get("/feed/following"), 200)
    posts = body["posts"]

    assert len(posts) == 3, f"expected exactly three posts, got {len(posts)}: {posts}"
    assert values(posts, "id") == [bob_second["id"], carol_post["id"], bob_first["id"]]
    assert dave_post["id"] not in values(posts, "id")
    assert "Dave's post" not in values(posts, "content")


def test_tc091_following_feed_rejects_request_with_no_valid_session(
    client: TestClient,
) -> None:
    response = client.get(
        "/feed/following",
        headers={"Authorization": "Bearer invalid-token-123"},
    )

    assert response.status_code == 401, response.text


def test_tc093_following_feed_returns_empty_state_when_following_no_one(
    client: TestClient,
) -> None:
    eve = _signup(client, "eve093")

    body = expect(eve.get("/feed/following"), 200)

    assert body["posts"] == []
