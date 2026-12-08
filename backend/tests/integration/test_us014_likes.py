"""US-014.3: Like/unlike integration tests (AC-034, AC-035, AC-036) for POST and
DELETE /posts/{id}/like, named with their test case IDs.

The test cases describe a post with a like count of 3 before the step under test; the
API has no way to set a post's like count directly, so each test makes that starting
count by having three other signed-in users like the post first.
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


def _post_liked_three_times(client: TestClient, author: TestClient, suffix: str) -> dict:
    """A post by ``author`` with a starting like count of 3, from three other users."""
    post = expect(author.post("/posts", json={"content": "Enjoying the sunny weather today"}), 201)
    for i in range(3):
        liker = _signup(client, f"liker{suffix}{i}")
        expect(liker.post(f"/posts/{post['id']}/like"), 200)
    return post


def test_tc095_liking_an_unliked_post_increases_its_like_count_and_marks_it_liked(
    client: TestClient,
) -> None:
    diego = _signup(client, "diego_d095")
    maya = _signup(client, "maya89")
    post = _post_liked_three_times(client, diego, "095")

    like_body = expect(maya.post(f"/posts/{post['id']}/like"), 200)
    assert like_body["likeCount"] == 4
    assert like_body["likedByMe"] is True

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["likeCount"] == 4


def test_tc097_liking_a_post_without_being_signed_in_is_rejected(client: TestClient) -> None:
    diego = _signup(client, "diego_d097")
    post = _post_liked_three_times(client, diego, "097")

    response = client.post(f"/posts/{post['id']}/like")
    assert response.status_code in (401, 403), response.text

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["likeCount"] == 3


def test_tc098_unliking_a_previously_liked_post_decreases_count_and_removes_the_like(
    client: TestClient,
) -> None:
    diego = _signup(client, "diego_d098")
    maya = _signup(client, "maya89_098")
    post = _post_liked_three_times(client, diego, "098")
    expect(maya.post(f"/posts/{post['id']}/like"), 200)

    unlike_body = expect(maya.delete(f"/posts/{post['id']}/like"), 200)
    assert unlike_body["likeCount"] == 3
    assert unlike_body["likedByMe"] is False

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["likeCount"] == 3


def test_tc100_unliking_a_post_without_being_signed_in_is_rejected(client: TestClient) -> None:
    diego = _signup(client, "diego_d100")
    post = _post_liked_three_times(client, diego, "100")

    response = client.delete(f"/posts/{post['id']}/like")
    assert response.status_code in (401, 403), response.text

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["likeCount"] == 3


def test_tc101_liking_an_already_liked_post_a_second_time_does_not_double_count(
    client: TestClient,
) -> None:
    diego = _signup(client, "diego_d101")
    maya = _signup(client, "maya89_101")
    post = _post_liked_three_times(client, diego, "101")

    first_like = expect(maya.post(f"/posts/{post['id']}/like"), 200)
    assert first_like["likeCount"] == 4
    assert first_like["likedByMe"] is True

    second_like = expect(maya.post(f"/posts/{post['id']}/like"), 200)
    assert second_like["likeCount"] == 4
    assert second_like["likedByMe"] is True

    fetched = expect(client.get(f"/posts/{post['id']}"), 200)
    assert fetched["likeCount"] == 4
