"""Add the follows table (US-011, AC-027, AC-028): one row per "follower follows
followed" relationship, used to build the signed-in user's following feed.

Revision ID: 0010
Revises: 0009
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0010"
down_revision: str | None = "0009"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.create_table(
        "follows",
        sa.Column("id", sa.String(36), primary_key=True, nullable=False),
        sa.Column("follower_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("followed_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
    )
    op.create_index("ix_follows_follower_id", "follows", ["follower_id"])


def downgrade() -> None:
    op.drop_index("ix_follows_follower_id", table_name="follows")
    op.drop_table("follows")
