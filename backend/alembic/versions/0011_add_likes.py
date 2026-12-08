"""Add the likes table (US-014, AC-034, AC-035, AC-036): one row per "user likes post"
relationship, with a unique index so the same user can never like the same post twice.

Revision ID: 0011
Revises: 0010
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0011"
down_revision: str | None = "0010"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.create_table(
        "likes",
        sa.Column("id", sa.String(36), primary_key=True, nullable=False),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("post_id", sa.String(36), sa.ForeignKey("posts.id"), nullable=False),
    )
    op.create_index("ix_likes_user_id_post_id", "likes", ["user_id", "post_id"], unique=True)


def downgrade() -> None:
    op.drop_index("ix_likes_user_id_post_id", table_name="likes")
    op.drop_table("likes")
