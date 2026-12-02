"""US-010.3: Explore feed integration tests (AC-025, AC-026) for GET /feed/explore,
named with their test case IDs.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient

from app.models import User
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


def test_tc057_explore_feed_returns_public_posts_newest_first(client: TestClient) -> None:
    alice = _signup(client, "alice057")
    bob = _signup(client, "bob057")

    first = expect(alice.post("/posts", json={"content": "Alice first post"}), 201)
    second = expect(bob.post("/posts", json={"content": "Bob only post"}), 201)
    third = expect(alice.post("/posts", json={"content": "Alice second post"}), 201)

    body = expect(client.get("/feed/explore"), 200)
    posts = body["posts"]

    expected_order = [third["id"], second["id"], first["id"]]
    seen_order = [p["id"] for p in posts if p["id"] in expected_order]
    assert seen_order == expected_order, (
        f"expected the three posts newest first {expected_order}, got {seen_order}"
    )


def test_tc059_deleted_post_disappears_from_explore_feed(client: TestClient) -> None:
    alice = _signup(client, "alice059")

    created = expect(alice.post("/posts", json={"content": "Post to be removed"}), 201)
    post_id = created["id"]

    before = expect(client.get("/feed/explore"), 200)
    assert post_id in values(before["posts"], "id")

    delete_response = alice.delete(f"/posts/{post_id}")
    assert delete_response.status_code in (200, 204), delete_response.text

    after = expect(client.get("/feed/explore"), 200)
    assert post_id not in values(after["posts"], "id")
    assert "Post to be removed" not in values(after["posts"], "content")


def test_tc061_post_from_a_deleted_author_account_disappears_from_explore_feed(
    client: TestClient, db_session
) -> None:
    carol = _signup(client, "carol061")

    created = expect(carol.post("/posts", json={"content": "Carol only post"}), 201)
    post_id = created["id"]

    # Carol's account is deleted outside the API (e.g. by site administration), as the
    # test case's precondition describes; the API spec exposes no endpoint for this.
    user = db_session.query(User).filter_by(username="carol061").one()
    db_session.delete(user)
    db_session.commit()

    body = expect(client.get("/feed/explore"), 200)
    posts = body["posts"]
    assert post_id not in values(posts, "id")
    assert "Carol only post" not in values(posts, "content")
