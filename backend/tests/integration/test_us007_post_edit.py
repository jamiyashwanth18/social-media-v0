"""US-007.3: Post editing integration tests (AC-018, AC-019) for PATCH /posts/{id},
named with their test case IDs.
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


def test_tc072_author_edits_own_post_within_limit(client: TestClient) -> None:
    owner = _signup(client, "owner1")
    original = "This is my original post."
    edited_text = "This is my original post, now fixed."

    created = expect(owner.post("/posts", json={"content": original}), 201)
    post_id = created["id"]
    assert created["content"] == original

    updated = expect(owner.patch(f"/posts/{post_id}", json={"text": edited_text}), 200)
    assert updated["content"] == edited_text
    assert updated["edited"] is True

    fetched = expect(client.get(f"/posts/{post_id}"), 200)
    assert fetched["content"] == edited_text
    assert fetched["edited"] is True


def test_tc073_edit_rejected_when_text_exceeds_character_limit(client: TestClient) -> None:
    owner = _signup(client, "owner3")
    original = "Short text."

    created = expect(owner.post("/posts", json={"content": original}), 201)
    post_id = created["id"]

    over_limit = "a" * 501
    response = owner.patch(f"/posts/{post_id}", json={"text": over_limit})
    assert response.status_code == 400, response.text
    assert "1" in str(response.json())

    fetched = expect(client.get(f"/posts/{post_id}"), 200)
    assert fetched["content"] == original
    assert fetched["edited"] is False


def test_tc074_edit_rejected_when_text_is_whitespace_only(client: TestClient) -> None:
    owner = _signup(client, "owner4")
    original = "Keeping this one."

    created = expect(owner.post("/posts", json={"content": original}), 201)
    post_id = created["id"]

    response = owner.patch(f"/posts/{post_id}", json={"text": "   "})
    assert response.status_code == 400, response.text

    fetched = expect(client.get(f"/posts/{post_id}"), 200)
    assert fetched["content"] == original
    assert fetched["edited"] is False


def test_tc077_non_author_cannot_edit_another_users_post(client: TestClient) -> None:
    owner = _signup(client, "owner2")
    original = "Owner original post."

    created = expect(owner.post("/posts", json={"content": original}), 201)
    post_id = created["id"]

    intruder = _signup(client, "intruder")
    response = intruder.patch(f"/posts/{post_id}", json={"text": "Hacked text."})
    assert response.status_code == 403, response.text

    fetched = expect(client.get(f"/posts/{post_id}"), 200)
    assert fetched["content"] == original
    assert fetched["edited"] is False
