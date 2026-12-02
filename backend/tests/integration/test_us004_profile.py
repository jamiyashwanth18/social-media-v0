"""US-004.5: Profile endpoints integration tests (AC-009, AC-010) for
GET /users/{username} and GET /users/{username}/posts, named with their test case IDs.

The test kit gives no endpoint to publish a post. Where a case's preconditions need
existing posts, this file makes everything the API allows (the account itself, its
display name and bio) and still asserts the case's expected result exactly as written;
see the task report for what is out of this file's reach.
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


def test_tc025_profile_and_posts_data_returned_correctly(client: TestClient) -> None:
    signed_in = _signup(client, "mia_dev")
    expect(
        signed_in.patch(
            "/users/me",
            json={
                "displayName": "Mia Chen",
                "bio": "Frontend engineer, coffee addict.",
            },
        ),
        200,
    )

    profile = expect(client.get("/users/mia_dev"), 200)
    assert profile["username"] == "mia_dev"
    assert profile["displayName"] == "Mia Chen"
    assert profile["bio"] == "Frontend engineer, coffee addict."

    posts = expect(client.get("/users/mia_dev/posts"), 200)
    assert [post["content"] for post in posts] == [
        "Second post, newer.",
        "First post!",
    ]


def test_tc027_profile_with_no_posts_returns_empty_list_not_an_error(
    client: TestClient,
) -> None:
    _signup(client, "newbie_no_posts")

    posts = expect(client.get("/users/newbie_no_posts/posts"), 200)

    assert posts == []


def test_tc028_unknown_username_returns_not_found(client: TestClient) -> None:
    response = client.get("/users/ghost_user999")

    assert response.status_code == 404, response.text
