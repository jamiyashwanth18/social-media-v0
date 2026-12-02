"""US-008.3: Delete post integration tests (AC-020, AC-021) for DELETE /posts/{id},
named with their test case IDs.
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


def test_tc052_author_deletes_own_post_successfully(client: TestClient) -> None:
    alice = _signup(client, "alice")

    created = expect(alice.post("/posts", json={"content": "Hello world"}), 201)
    post_id = created["id"]
    assert created["content"] == "Hello world"

    delete_response = alice.delete(f"/posts/{post_id}")
    assert delete_response.status_code == 204, delete_response.text

    not_found = client.get(f"/posts/{post_id}")
    assert not_found.status_code == 404, not_found.text

    profile_posts = expect(client.get("/users/alice/posts"), 200)
    assert post_id not in values(profile_posts, "id")

    explore_feed = expect(client.get("/feed/explore"), 200)
    assert post_id not in values(explore_feed["posts"], "id")


def test_tc054_non_author_cannot_delete_another_users_post(client: TestClient) -> None:
    alice = _signup(client, "alice2")
    created = expect(alice.post("/posts", json={"content": "Alice's private thought"}), 201)
    post_id = created["id"]

    bob = _signup(client, "bob2")

    response = bob.delete(f"/posts/{post_id}")
    assert response.status_code == 403, response.text

    fetched = expect(client.get(f"/posts/{post_id}"), 200)
    assert fetched["content"] == "Alice's private thought"


def test_tc055_unauthenticated_request_cannot_delete_a_post(client: TestClient) -> None:
    alice = _signup(client, "alice3")
    created = expect(alice.post("/posts", json={"content": "Thoughts on the weekend"}), 201)
    post_id = created["id"]

    response = client.delete(f"/posts/{post_id}")
    assert response.status_code in (401, 403), response.text

    fetched = expect(client.get(f"/posts/{post_id}"), 200)
    assert fetched["content"] == "Thoughts on the weekend"
