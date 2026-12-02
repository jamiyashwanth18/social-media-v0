"""Sign-in, proved on the test database. Part of the scaffold's test kit.

The `auth_client` fixture (tests/conftest.py) signs in the same way, so a failure here
explains a failure in every test that uses it.

US-001.3: signup endpoint integration tests (AC-001..AC-004) for POST /auth/signup live
at the bottom of this file, named with their test case IDs.

US-003.3: sign-out and session expiry integration tests (AC-007, AC-008) for
POST /auth/logout live at the very bottom, named with their test case IDs.
"""

import os
import secrets
import time
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user
from app.seed import seed
from tests.api_checks import expect


def test_a_signed_in_user_reads_their_profile(auth_client: TestClient) -> None:
    response = auth_client.get("/auth/me")

    assert response.status_code == 200
    assert response.json()["role"] == USER_ROLE


def test_without_a_token_the_profile_is_refused(client: TestClient) -> None:
    assert client.get("/auth/me").status_code == 401


def _email() -> str:
    """A new address per test: the database may already hold users the app seeded."""
    return f"kit-{uuid4().hex[:12]}@example.com"


def test_a_wrong_password_is_refused(client: TestClient, db_session: Session) -> None:
    email = _email()
    ensure_user(db_session, email=email, password=secrets.token_urlsafe(), role=USER_ROLE)

    response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe()}
    )

    assert response.status_code == 401


def test_the_seed_makes_its_users_once(db_session: Session) -> None:
    settings = {
        "BOOTSTRAP_ADMIN_EMAIL": _email(),
        "BOOTSTRAP_ADMIN_PASSWORD": secrets.token_urlsafe(),
        "SMOKE_TEST_EMAIL": _email(),
        "SMOKE_TEST_PASSWORD": secrets.token_urlsafe(),
    }

    assert seed(db_session, settings) == 2
    assert seed(db_session, settings) == 0


def _no_secret_leaked(body: object, pw: str) -> bool:
    """True when neither the plain password nor a value that looks like its hash is
    present anywhere in the (possibly nested) response body."""
    text = str(body).lower()
    if pw.lower() in text:
        return False
    if "hash" in text:
        return False
    return True


def test_tc016_successful_signup_with_valid_email_password_and_username(
    client: TestClient,
) -> None:
    email = f"{_email()}"
    username = f"alice123-{uuid4().hex[:10]}"
    pw = secrets.token_urlsafe(16)

    signup_body = expect(
        client.post(
            "/auth/signup",
            json={"email": email, "username": username, "password": pw},
        ),
        200,
    )

    assert "token" in signup_body
    assert _no_secret_leaked(signup_body, pw)

    signed_in = TestClient(client.app)
    signed_in.headers["Authorization"] = f"Bearer {signup_body['token']}"
    feed_response = signed_in.get("/feed/following")

    assert feed_response.status_code == 200, feed_response.text
    feed_body = feed_response.json()
    assert feed_body == [] or feed_body.get("items") == []


def test_tc018_signup_rejected_when_email_already_registered(client: TestClient) -> None:
    email = _email()
    first_username = f"carol789-{uuid4().hex[:10]}"
    second_username = f"carol999-{uuid4().hex[:10]}"

    expect(
        client.post(
            "/auth/signup",
            json={
                "email": email,
                "username": first_username,
                "password": secrets.token_urlsafe(16),
            },
        ),
        200,
    )

    second_response = client.post(
        "/auth/signup",
        json={
            "email": email,
            "username": second_username,
            "password": secrets.token_urlsafe(16),
        },
    )

    assert second_response.status_code == 409, second_response.text
    assert "email" in second_response.text.lower()


def test_tc020_signup_rejected_when_password_shorter_than_minimum_length(
    client: TestClient,
) -> None:
    email = _email()
    username = f"erin001-{uuid4().hex[:10]}"

    response = client.post(
        "/auth/signup",
        json={"email": email, "username": username, "password": "ab1"},
    )

    assert response.status_code == 422, response.text
    body = response.json()
    locations = [tuple(error["loc"]) for error in body["detail"]]
    assert any("password" in location for location in locations), body


def test_tc021_signup_rejected_when_required_field_left_empty(client: TestClient) -> None:
    email = _email()

    response = client.post(
        "/auth/signup",
        json={"email": email, "username": "", "password": secrets.token_urlsafe(16)},
    )

    assert response.status_code == 422, response.text
    body = response.json()
    locations = [tuple(error["loc"]) for error in body["detail"]]
    assert any("username" in location for location in locations), body


def test_tc023_password_never_returned_by_any_api_response_after_signup(
    client: TestClient,
) -> None:
    email = _email()
    username = f"hank003-{uuid4().hex[:10]}"
    pw = secrets.token_urlsafe(16)

    signup_body = expect(
        client.post(
            "/auth/signup",
            json={"email": email, "username": username, "password": pw},
        ),
        200,
    )
    assert "token" in signup_body
    assert _no_secret_leaked(signup_body, pw)

    login_body = expect(
        client.post("/auth/login", json={"email": email, "password": pw}),
        200,
    )
    assert _no_secret_leaked(login_body, pw)

    profile_response = client.get(f"/users/{username}")
    assert profile_response.status_code == 200, profile_response.text
    assert _no_secret_leaked(profile_response.json(), pw)


# US-002.3: sign-in endpoint integration tests (AC-005, AC-006) for POST /auth/login,
# named with their test case IDs.


def test_tc001_successful_sign_in_with_correct_email_and_password(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    body = expect(client.post("/auth/login", json={"email": email, "password": pw}), 200)

    assert isinstance(body.get("token"), str)
    assert body["token"]


def test_tc003_sign_in_rejected_with_wrong_password(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe(16)}
    )

    assert response.status_code == 401, response.text
    body = response.json()
    message = str(body).lower()
    assert email.lower() not in message
    assert "password" not in message


def test_tc004_sign_in_rejected_with_unknown_email(client: TestClient) -> None:
    unknown_email = f"unknown-{uuid4().hex[:12]}@example.com"

    response = client.post(
        "/auth/login", json={"email": unknown_email, "password": secrets.token_urlsafe(16)}
    )

    assert response.status_code == 401, response.text
    body = response.json()
    message = str(body).lower()
    assert unknown_email.lower() not in message
    assert "unknown" not in message
    assert "exist" not in message


def test_tc005_generic_error_message_identical_for_wrong_email_and_wrong_password(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    unknown_email = f"unknown-{uuid4().hex[:12]}@example.com"

    wrong_password_response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe(16)}
    )
    unknown_email_response = client.post(
        "/auth/login", json={"email": unknown_email, "password": secrets.token_urlsafe(16)}
    )

    assert wrong_password_response.status_code == 401, wrong_password_response.text
    assert unknown_email_response.status_code == 401, unknown_email_response.text
    assert wrong_password_response.json() == unknown_email_response.json()


# US-003.3: sign-out and session expiry integration tests (AC-007, AC-008) for
# POST /auth/logout, named with their test case IDs.


def test_tc010_sign_out_revokes_session_and_blocks_account_only_access(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login_body = expect(client.post("/auth/login", json={"email": email, "password": pw}), 200)
    tok = login_body["token"]
    signed_in = TestClient(client.app)
    signed_in.headers["Authorization"] = f"Bearer {tok}"

    logout_response = signed_in.post("/auth/logout")
    assert logout_response.status_code == 200, logout_response.text

    blocked_response = signed_in.patch("/users/me", json={"bio": "Hello world"})
    assert blocked_response.status_code == 401, blocked_response.text


def test_tc012_signing_out_twice_is_rejected_on_the_second_attempt(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login_body = expect(client.post("/auth/login", json={"email": email, "password": pw}), 200)
    tok = login_body["token"]
    signed_in = TestClient(client.app)
    signed_in.headers["Authorization"] = f"Bearer {tok}"

    first_logout = signed_in.post("/auth/logout")
    assert first_logout.status_code == 200, first_logout.text

    second_logout = signed_in.post("/auth/logout")
    assert second_logout.status_code == 401, second_logout.text


def test_tc013_expired_session_rejected_on_account_only_endpoint(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login_body = expect(client.post("/auth/login", json={"email": email, "password": pw}), 200)
    tok = login_body["token"]

    # The sandbox configures a short session expiry window so idle time can be made to
    # exceed it without the suite waiting for a real-world expiry window.
    expiry_seconds = float(os.environ.get("SESSION_EXPIRY_SECONDS", "2"))
    time.sleep(expiry_seconds + 1)

    signed_in = TestClient(client.app)
    signed_in.headers["Authorization"] = f"Bearer {tok}"
    response = signed_in.patch("/users/me", json={"bio": "Hi there"})

    assert response.status_code == 401, response.text


def test_tc015_active_session_within_expiry_is_still_accepted(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login_body = expect(client.post("/auth/login", json={"email": email, "password": pw}), 200)
    tok = login_body["token"]
    signed_in = TestClient(client.app)
    signed_in.headers["Authorization"] = f"Bearer {tok}"

    response = signed_in.patch("/users/me", json={"bio": "Still here"})

    assert response.status_code == 200, response.text
