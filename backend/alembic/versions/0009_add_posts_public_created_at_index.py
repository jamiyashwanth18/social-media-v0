"""Add posts.is_public and the idx_posts_public_created_at index (US-010, NFR-007):
keeps the explore feed's "public posts, newest first" query fast under many
simultaneous readers.

Revision ID: 0009
Revises: 0008
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0009"
down_revision: str | None = "0008"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.add_column(
        "posts",
        sa.Column("is_public", sa.Boolean(), nullable=False, server_default=sa.true()),
    )
    op.create_index("idx_posts_public_created_at", "posts", ["is_public", "created_at"])


def downgrade() -> None:
    op.drop_index("idx_posts_public_created_at", table_name="posts")
    op.drop_column("posts", "is_public")
