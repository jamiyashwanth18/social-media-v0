"""Checks the API tests share. Part of the scaffold's test kit (see TESTING.md).

from tests.api_checks import by_id, expect, values

task = expect(client.post("/tasks", json={"title": "Buy milk"}), 201)
listed = expect(client.get("/tasks"), 200)
assert by_id(listed, task["id"])["title"] == "Buy milk"
"""

from typing import Any


def expect(response: Any, status: int) -> Any:
    """The response's JSON body, after checking its status code. A failure shows the code
    and the body the API gave. An empty body (a 204) gives None."""
    assert (
        response.status_code == status
    ), f"expected status {status}, got {response.status_code}: {response.text}"
    return response.json() if response.content else None


def by_id(items: list[dict[str, Any]], item_id: Any, key: str = "id") -> dict[str, Any]:
    """The one item in ``items`` whose ``key`` is ``item_id``. Fails when none or several are."""
    found = [item for item in items if item.get(key) == item_id]
    assert len(found) == 1, f"expected one item with {key}={item_id!r}, found {len(found)}: {items}"
    return found[0]


def values(items: list[dict[str, Any]], field: str) -> list[Any]:
    """The ``field`` of every item in ``items``, in order."""
    return [item[field] for item in items]
