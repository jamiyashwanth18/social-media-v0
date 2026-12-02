"""US-005.3: Profile edit integration tests (AC-011, AC-012, AC-013) for
PATCH /users/me, named with their test case IDs.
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


def test_tc038_update_display_name_and_bio_within_limits(client: TestClient) -> None:
    alice = _signup(client, "alice")

    updated = expect(
        alice.patch(
            "/users/me",
            json={"displayName": "Alice Wonder", "bio": "Loves hiking and coffee."},
        ),
        200,
    )
    assert updated["displayName"] == "Alice Wonder"
    assert updated["bio"] == "Loves hiking and coffee."

    profile = expect(client.get("/users/alice"), 200)
    assert profile["displayName"] == "Alice Wonder"
    assert profile["bio"] == "Loves hiking and coffee."


def test_tc040_bio_at_exactly_maximum_length_saves(client: TestClient) -> None:
    alice = _signup(client, "alice")
    bio_160 = "x" * 160

    expect(alice.patch("/users/me", json={"bio": bio_160}), 200)

    profile = expect(client.get("/users/alice"), 200)
    assert profile["bio"] == bio_160
    assert len(profile["bio"]) == 160


def test_tc041_bio_over_maximum_length_is_rejected(client: TestClient) -> None:
    alice = _signup(client, "alice")
    expect(alice.patch("/users/me", json={"bio": "Loves hiking and coffee."}), 200)

    bio_161 = "x" * 161
    response = alice.patch("/users/me", json={"bio": bio_161})
    assert response.status_code == 422, response.text

    profile = expect(client.get("/users/alice"), 200)
    assert profile["bio"] == "Loves hiking and coffee."


def test_tc043_editing_own_profile_never_changes_another_users_profile(
    client: TestClient,
) -> None:
    alice = _signup(client, "alice")
    bob = _signup(client, "bob")
    expect(
        bob.patch("/users/me", json={"displayName": "Bob", "bio": "Bob original bio"}),
        200,
    )

    bob_profile = expect(client.get("/users/bob"), 200)
    assert bob_profile["username"] == "bob"
    assert bob_profile["displayName"] == "Bob"
    assert bob_profile["bio"] == "Bob original bio"

    updated = expect(alice.patch("/users/me", json={"displayName": "A Updated"}), 200)
    assert updated["displayName"] == "A Updated"

    bob_profile_after = expect(client.get("/users/bob"), 200)
    assert bob_profile_after["displayName"] == "Bob"
    assert bob_profile_after["bio"] == "Bob original bio"


def test_tc045_attempt_to_change_another_users_profile_data_is_rejected(
    client: TestClient,
) -> None:
    alice = _signup(client, "alice")
    bob = _signup(client, "bob")
    expect(
        bob.patch("/users/me", json={"displayName": "Bob", "bio": "Bob original bio"}),
        200,
    )

    expect(
        alice.patch(
            "/users/me",
            json={
                "username": "bob",
                "displayName": "Hacked Name",
                "bio": "Hacked bio",
            },
        ),
        200,
    )

    bob_profile = expect(client.get("/users/bob"), 200)
    assert bob_profile["displayName"] == "Bob"
    assert bob_profile["bio"] == "Bob original bio"

    alice_profile = expect(client.get("/users/alice"), 200)
    assert alice_profile["displayName"] == "Hacked Name"
    assert alice_profile["bio"] == "Hacked bio"
