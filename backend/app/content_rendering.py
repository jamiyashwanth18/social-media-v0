"""Renders a post's stored content for display (AC-022, AC-023).

The API spec carries no separate "rendered" field: `PostOut.content` is the one place a
post's text is shown, so this is where a web URL becomes a clickable `<a>` and an
`@mention` of an existing username becomes a link to that profile. A `#hashtag` is left
as plain text here: AC-024 is served by its own listing endpoint
(GET /hashtags/{tag}/posts), not by turning the tag into a link inline.
"""

import html
import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import User

_TOKEN_RE = re.compile(r"(https?://[^\s<]+)|@([A-Za-z0-9_]+)")


def render_content(content: str, session: Session) -> str:
    """`content` with its URLs and known-user @mentions wrapped in anchors.

    Everything else is HTML-escaped, so the result is safe to drop straight into a page:
    a mention of a username nobody has stays plain, escaped text (AC-023).
    """
    mentioned = {m.group(1) for m in re.finditer(r"@([A-Za-z0-9_]+)", content)}
    existing: set[str] = set()
    if mentioned:
        existing = set(
            session.scalars(select(User.username).where(User.username.in_(mentioned))).all()
        )

    pieces: list[str] = []
    last_end = 0
    for match in _TOKEN_RE.finditer(content):
        start, end = match.span()
        pieces.append(html.escape(content[last_end:start], quote=False))
        url, username = match.group(1), match.group(2)
        if url:
            safe_url = html.escape(url, quote=True)
            pieces.append(f'<a href="{safe_url}">{safe_url}</a>')
        elif username in existing:
            safe_username = html.escape(username, quote=False)
            pieces.append(f'<a href="/users/{safe_username}">@{safe_username}</a>')
        else:
            pieces.append(html.escape(match.group(0), quote=False))
        last_end = end
    pieces.append(html.escape(content[last_end:], quote=False))
    return "".join(pieces)
