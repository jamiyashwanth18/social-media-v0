"""US-015.5: Integration tests for post replies (AC-037, AC-038, AC-039) for
POST/GET /posts/{id}/replies and DELETE /replies/{id}, named with their test case IDs.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient

from tests.api_checks import expect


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


def test_tc114_create_a_reply_within_the_character_limit(client: TestClient) -> None:
    omar = _signup(client, "omar114")
    priya = _signup(client, "priya114")
    post = expect(omar.post("/posts", json={"content": "Excited for the weekend!"}), 201)

    created = expect(
        priya.post(
            f"/posts/{post['id']}/replies",
            json={"text": "Totally agree, can't wait!"},
        ),
        201,
    )
    assert created["authorUsername"] == "priya114"
    assert created["content"] == "Totally agree, can't wait!"
    assert created["createdAt"]

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["replyCount"] == 1


def test_tc115_reject_a_reply_over_the_character_limit(client: TestClient) -> None:
    omar = _signup(client, "omar115")
    priya = _signup(client, "priya115")
    post = expect(omar.post("/posts", json={"content": "Any plans this weekend?"}), 201)

    response = priya.post(f"/posts/{post['id']}/replies", json={"text": "a" * 510})
    assert response.status_code == 400, response.text

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["replyCount"] == 0


def test_tc116_reject_an_empty_or_whitespace_only_reply(client: TestClient) -> None:
    omar = _signup(client, "omar116")
    priya = _signup(client, "priya116")
    post = expect(omar.post("/posts", json={"content": "What's new, everyone?"}), 201)

    response = priya.post(f"/posts/{post['id']}/replies", json={"text": "   "})
    assert response.status_code == 400, response.text

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["replyCount"] == 0


def test_tc117_reject_reply_creation_without_a_valid_session(client: TestClient) -> None:
    omar = _signup(client, "omar117")
    post = expect(omar.post("/posts", json={"content": "Big news coming soon"}), 201)

    no_auth_response = client.post(f"/posts/{post['id']}/replies", json={"text": "Nice one!"})
    assert no_auth_response.status_code == 401, no_auth_response.text

    invalid_token_client = TestClient(client.app)
    invalid_token_client.headers["Authorization"] = "Bearer expired-or-invalid-token-123"
    invalid_response = invalid_token_client.post(
        f"/posts/{post['id']}/replies", json={"text": "Nice one!"}
    )
    assert invalid_response.status_code == 401, invalid_response.text

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["replyCount"] == 0


def test_tc120_replies_are_listed_newest_first_with_author_and_timestamp(
    client: TestClient,
) -> None:
    omar = _signup(client, "omar120")
    alice = _signup(client, "alice120")
    bob = _signup(client, "bob120")
    chloe = _signup(client, "chloe120")
    post = expect(omar.post("/posts", json={"content": "Morning thoughts on the match"}), 201)

    r1 = expect(alice.post(f"/posts/{post['id']}/replies", json={"text": "First!"}), 201)
    r2 = expect(bob.post(f"/posts/{post['id']}/replies", json={"text": "Agreed."}), 201)
    r3 = expect(chloe.post(f"/posts/{post['id']}/replies", json={"text": "Great point."}), 201)

    listed = expect(client.get(f"/posts/{post['id']}/replies"), 200)
    replies = listed["replies"]
    assert [r["id"] for r in replies] == [r3["id"], r2["id"], r1["id"]]
    assert [r["authorUsername"] for r in replies] == ["chloe120", "bob120", "alice120"]
    for r in replies:
        assert r["createdAt"]


def test_tc122_author_deletes_own_reply_and_count_decreases(client: TestClient) -> None:
    omar = _signup(client, "omar122")
    priya = _signup(client, "priya122")
    post = expect(omar.post("/posts", json={"content": "Weekend hiking plans"}), 201)
    reply = expect(priya.post(f"/posts/{post['id']}/replies", json={"text": "Sounds fun!"}), 201)

    response = priya.delete(f"/replies/{reply['id']}")
    assert response.status_code in (200, 204), response.text

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["replyCount"] == 0


def test_tc123_non_author_cannot_delete_another_users_reply(client: TestClient) -> None:
    omar = _signup(client, "omar123")
    priya = _signup(client, "priya123")
    post = expect(omar.post("/posts", json={"content": "Book recommendations wanted"}), 201)
    reply = expect(priya.post(f"/posts/{post['id']}/replies", json={"text": "Try this one!"}), 201)

    response = omar.delete(f"/replies/{reply['id']}")
    assert response.status_code == 403, response.text

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["replyCount"] == 1
