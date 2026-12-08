"""US-013.4: Follow/unfollow integration tests (AC-031, AC-032, AC-033) for
POST and DELETE /follows/{username}, named with their test case IDs.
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


def test_tc103_follow_a_user_adds_them_to_following_feed(client: TestClient) -> None:
    alice = _signup(client, "alice103")
    bob = _signup(client, "bob103")
    expect(bob.post("/posts", json={"content": "Hello from Bob"}), 201)

    follow_body = expect(alice.post("/follows/bob103"), 200)
    assert follow_body["username"] == "bob103"
    assert follow_body["following"] is True

    feed = expect(alice.get("/feed/following"), 200)
    posts = feed["posts"]
    assert "Hello from Bob" in values(posts, "content")


def test_tc104_follow_an_unknown_username_is_rejected(client: TestClient) -> None:
    alice = _signup(client, "alice104")

    response = alice.post("/follows/ghostuser404")

    assert response.status_code == 404, response.text

    feed = expect(alice.get("/feed/following"), 200)
    assert feed["posts"] == []


def test_tc106_repeat_follow_of_an_already_followed_user_stays_consistent(
    client: TestClient,
) -> None:
    alice = _signup(client, "alice106")
    bob = _signup(client, "bob106")
    expect(bob.post("/posts", json={"content": "Already followed post"}), 201)

    expect(alice.post("/follows/bob106"), 200)

    follow_again = expect(alice.post("/follows/bob106"), 200)
    assert follow_again["username"] == "bob106"
    assert follow_again["following"] is True

    feed = expect(alice.get("/feed/following"), 200)
    posts = feed["posts"]
    assert values(posts, "content").count("Already followed post") == 1


def test_tc107_unfollow_a_user_removes_their_posts_from_following_feed(
    client: TestClient,
) -> None:
    alice = _signup(client, "alice107")
    bob = _signup(client, "bob107")
    expect(bob.post("/posts", json={"content": "Post before unfollow"}), 201)

    expect(alice.post("/follows/bob107"), 200)
    before = expect(alice.get("/feed/following"), 200)
    assert "Post before unfollow" in values(before["posts"], "content")

    unfollow_body = expect(alice.delete("/follows/bob107"), 200)
    assert unfollow_body["username"] == "bob107"
    assert unfollow_body["following"] is False

    after = expect(alice.get("/feed/following"), 200)
    assert "Post before unfollow" not in values(after["posts"], "content")


def test_tc108_unfollow_a_user_that_is_not_currently_followed(client: TestClient) -> None:
    alice = _signup(client, "alice108")
    _signup(client, "carol108")

    body = expect(alice.delete("/follows/carol108"), 200)
    assert body["username"] == "carol108"
    assert body["following"] is False

    feed = expect(alice.get("/feed/following"), 200)
    assert feed["posts"] == []


def test_tc109_unfollow_an_unknown_username_is_rejected(client: TestClient) -> None:
    alice = _signup(client, "alice109")
    bob = _signup(client, "bob109")
    expect(bob.post("/posts", json={"content": "Bob's post"}), 201)
    expect(alice.post("/follows/bob109"), 200)

    response = alice.delete("/follows/ghostuser404")

    assert response.status_code == 404, response.text

    feed = expect(alice.get("/feed/following"), 200)
    assert "Bob's post" in values(feed["posts"], "content")


def test_tc111_self_follow_is_rejected_by_the_api(client: TestClient) -> None:
    alice = _signup(client, "alice111")

    response = alice.post("/follows/alice111")

    assert response.status_code == 400, response.text

    feed = expect(alice.get("/feed/following"), 200)
    assert feed["posts"] == []
