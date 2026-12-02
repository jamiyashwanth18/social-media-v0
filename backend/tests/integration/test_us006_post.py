"""US-006.3: Post creation integration tests (AC-014, AC-015, AC-016) for POST /posts,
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


def test_tc030_create_valid_post_appears_everywhere(client: TestClient) -> None:
    alice = _signup(client, "alice99")
    text = "Just shipped a new feature! Feeling great about it."

    created = expect(alice.post("/posts", json={"content": text}), 201)
    assert created["authorUsername"] == "alice99"
    assert created["content"] == text
    assert created["createdAt"]

    fetched = expect(client.get(f"/posts/{created['id']}"), 200)
    assert fetched["authorUsername"] == "alice99"
    assert fetched["content"] == text
    assert fetched["createdAt"]

    own_posts = expect(client.get("/users/alice99/posts"), 200)
    assert values(own_posts, "id")[0] == created["id"]

    explore = expect(client.get("/feed/explore"), 200)
    assert values(explore["posts"], "id")[0] == created["id"]


def test_tc032_reject_post_over_500_character_limit(client: TestClient) -> None:
    alice = _signup(client, "alice99")
    text = "a" * 501

    response = alice.post("/posts", json={"content": text})
    assert response.status_code == 400, response.text
    body = response.json()
    assert "1" in str(body)


def test_tc034_reject_empty_and_whitespace_only_text(client: TestClient) -> None:
    alice = _signup(client, "alice99")

    empty_response = alice.post("/posts", json={"content": ""})
    assert empty_response.status_code == 400, empty_response.text

    whitespace_response = alice.post("/posts", json={"content": "    "})
    assert whitespace_response.status_code == 400, whitespace_response.text


def test_tc036_created_and_retrieved_post_never_has_a_media_field(
    client: TestClient,
) -> None:
    alice = _signup(client, "alice99")
    text = "Check this out"

    created = expect(alice.post("/posts", json={"content": text}), 201)
    assert created["content"] == text
    for key in created:
        assert "media" not in key.lower()

    fetched = expect(client.get(f"/posts/{created['id']}"), 200)
    assert fetched["content"] == text
    for key in fetched:
        assert "media" not in key.lower()
