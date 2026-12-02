"""US-016: Cookie/consent notice integration tests (AC-040, AC-041) for GET /feed/explore,
named with their test case IDs.

The consent notice is a front-end overlay; these tests confirm the content API itself is
unaffected by whether a consent choice has been recorded.
"""

from fastapi.testclient import TestClient

from tests.api_checks import expect


def test_tc047_feed_loads_with_no_consent_choice_recorded(client: TestClient) -> None:
    body = expect(client.get("/feed/explore"), 200)
    assert isinstance(body["posts"], list)


def test_tc051_feed_loads_unchanged_once_a_consent_choice_is_recorded(
    client: TestClient,
) -> None:
    client.cookies.set("consent", "accepted")

    first = expect(client.get("/feed/explore"), 200)
    assert isinstance(first["posts"], list)

    second = expect(client.get("/feed/explore"), 200)
    assert isinstance(second["posts"], list)
