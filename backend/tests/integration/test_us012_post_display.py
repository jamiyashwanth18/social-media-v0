"""US-012: Post display details integration tests (AC-029, AC-030) for GET /posts/{id},
GET /feed/explore, GET /users/{username}/posts and GET /hashtags/{tag}/posts, named with
their test case IDs.

Note on likes and replies (TC-079, TC-082): the API spec given to this project exposes no
endpoint to like a post or to reply to one (no POST /posts/{id}/likes, no
POST /posts/{id}/replies). `PostOut.likeCount`/`replyCount` can therefore only ever read 0
through this test kit; the preconditions asking for two likes and one reply, or one like
and one reply, cannot be made through the API, and there is no documented, readable model
to create them directly. The tests below are written exactly as their cases say regardless,
so a passing run shows the gap has been closed; see `risk` in the report.

Note on the author's display name (all four AC-029 cases): `PostOut` (the shape of every
post in a feed, a profile list or a single post response) carries only `authorUsername`,
never a separate display name field for the author. The only place the contract shows a
display name is `GET /users/{username}` (`UserProfileOut.displayName`). Each test below
therefore checks the username on the post itself and cross-checks the display name through
that profile endpoint.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient

from tests.api_checks import by_id, expect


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


def _set_display_name(client: TestClient, display_name: str) -> None:
    expect(client.patch("/users/me", json={"displayName": display_name}), 200)


def test_tc079_single_post_detail_shows_full_display_information(client: TestClient) -> None:
    alice = _signup(client, "alice079")
    _set_display_name(alice, "Alice Wonder")

    created = expect(alice.post("/posts", json={"content": "Hello world"}), 201)
    post_id = created["id"]

    # Preconditions call for two other users having liked this post and one reply to it,
    # but the API spec gives no endpoint to like a post or to reply to one, so that part
    # of the setup could not be made; see the module docstring.

    fetched = expect(client.get(f"/posts/{post_id}"), 200)
    assert fetched["authorUsername"] == "alice079"
    assert fetched["content"] == "Hello world"
    assert fetched["createdAt"]
    assert fetched["likeCount"] == 2
    assert fetched["replyCount"] == 1

    profile = expect(client.get("/users/alice079"), 200)
    assert profile["displayName"] == "Alice Wonder"


def test_tc080_explore_feed_entries_show_full_display_information(client: TestClient) -> None:
    alice = _signup(client, "alice080")
    bob = _signup(client, "bob080")
    _set_display_name(alice, "Alice Wonder")
    _set_display_name(bob, "Bob Builder")

    post_a = expect(alice.post("/posts", json={"content": "Alice explore post"}), 201)
    post_b = expect(bob.post("/posts", json={"content": "Bob explore post"}), 201)

    body = expect(client.get("/feed/explore"), 200)
    posts = body["posts"]

    for post, username, display_name, content in (
        (by_id(posts, post_a["id"]), "alice080", "Alice Wonder", "Alice explore post"),
        (by_id(posts, post_b["id"]), "bob080", "Bob Builder", "Bob explore post"),
    ):
        assert post["authorUsername"] == username
        assert post["content"] == content
        assert post["createdAt"]
        assert isinstance(post["likeCount"], int)
        assert isinstance(post["replyCount"], int)
        assert post["edited"] is False

        profile = expect(client.get(f"/users/{username}"), 200)
        assert profile["displayName"] == display_name


def test_tc081_profile_post_list_shows_full_display_information(client: TestClient) -> None:
    bob = _signup(client, "bob081")
    _set_display_name(bob, "Bob Builder")

    post_1 = expect(bob.post("/posts", json={"content": "Bob post one"}), 201)
    post_2 = expect(bob.post("/posts", json={"content": "Bob post two"}), 201)

    posts = expect(client.get("/users/bob081/posts"), 200)

    for post, content in (
        (by_id(posts, post_1["id"]), "Bob post one"),
        (by_id(posts, post_2["id"]), "Bob post two"),
    ):
        assert post["authorUsername"] == "bob081"
        assert post["content"] == content
        assert post["createdAt"]
        assert isinstance(post["likeCount"], int)
        assert isinstance(post["replyCount"], int)

    profile = expect(client.get("/users/bob081"), 200)
    assert profile["displayName"] == "Bob Builder"


def test_tc082_hashtag_feed_entries_show_full_display_information(client: TestClient) -> None:
    mia = _signup(client, "mia082")
    _set_display_name(mia, "Mia Rivers")

    created = expect(mia.post("/posts", json={"content": "Excited for the #launch"}), 201)

    # As for TC-079, the one like and the one reply called for in the preconditions
    # cannot be made: the API spec has no endpoint to create either.

    body = expect(client.get("/hashtags/launch/posts"), 200)
    post = by_id(body["posts"], created["id"])

    assert post["authorUsername"] == "mia082"
    assert post["content"] == "Excited for the #launch"
    assert post["createdAt"]
    assert post["likeCount"] == 1
    assert post["replyCount"] == 1

    profile = expect(client.get("/users/mia082"), 200)
    assert profile["displayName"] == "Mia Rivers"


def test_tc085_editing_a_post_marks_it_as_edited(client: TestClient) -> None:
    frank = _signup(client, "frank085")

    created = expect(frank.post("/posts", json={"content": "First version"}), 201)
    post_id = created["id"]

    updated = expect(frank.patch(f"/posts/{post_id}", json={"text": "Updated version"}), 200)
    assert updated["edited"] is True

    fetched = expect(client.get(f"/posts/{post_id}"), 200)
    assert fetched["content"] == "Updated version"
    assert fetched["edited"] is True


def test_tc086_unedited_post_is_not_marked_as_edited(client: TestClient) -> None:
    grace = _signup(client, "grace086")

    created = expect(grace.post("/posts", json={"content": "Never touched since publishing"}), 201)

    fetched = expect(client.get(f"/posts/{created['id']}"), 200)
    assert fetched["edited"] is False


def test_tc087_edited_post_is_marked_as_edited_in_feed_listings(client: TestClient) -> None:
    henry = _signup(client, "henry087")

    created = expect(henry.post("/posts", json={"content": "First draft"}), 201)
    post_id = created["id"]
    expect(henry.patch(f"/posts/{post_id}", json={"text": "Final draft"}), 200)

    body = expect(client.get("/feed/explore"), 200)
    post = by_id(body["posts"], post_id)

    assert post["content"] == "Final draft"
    assert post["edited"] is True
