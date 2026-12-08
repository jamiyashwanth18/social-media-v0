"""Add the replies table (US-015, AC-037, AC-038, AC-039): one row per reply to a
post, with its author and timestamp. `posts.reply_count` already exists (0005); the
service keeps it in sync on create and delete.

Revision ID: 0012
Revises: 0011
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0012"
down_revision: str | None = "0011"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.create_table(
        "replies",
        sa.Column("id", sa.String(36), primary_key=True, nullable=False),
        sa.Column("post_id", sa.String(36), sa.ForeignKey("posts.id"), nullable=False),
        sa.Column("author_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("content", sa.String(500), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_replies_post_id", "replies", ["post_id"])
    op.create_index("ix_replies_created_at", "replies", ["created_at"])
    op.create_index("ix_replies_post_id_created_at", "replies", ["post_id", "created_at"])


def downgrade() -> None:
    op.drop_index("ix_replies_post_id_created_at", table_name="replies")
    op.drop_index("ix_replies_created_at", table_name="replies")
    op.drop_index("ix_replies_post_id", table_name="replies")
    op.drop_table("replies")
