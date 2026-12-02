"""Add post_hashtags: #hashtag tokens extracted from a post's content (US-006).

Revision ID: 0006
Revises: 0005
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0006"
down_revision: str | None = "0005"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.create_table(
        "post_hashtags",
        sa.Column("id", sa.String(36), primary_key=True, nullable=False),
        sa.Column("post_id", sa.String(36), sa.ForeignKey("posts.id"), nullable=False),
        sa.Column("hashtag", sa.String(100), nullable=False),
    )
    op.create_index("ix_post_hashtags_post_id", "post_hashtags", ["post_id"])
    op.create_index("ix_post_hashtags_hashtag", "post_hashtags", ["hashtag"])


def downgrade() -> None:
    op.drop_index("ix_post_hashtags_hashtag", table_name="post_hashtags")
    op.drop_index("ix_post_hashtags_post_id", table_name="post_hashtags")
    op.drop_table("post_hashtags")
