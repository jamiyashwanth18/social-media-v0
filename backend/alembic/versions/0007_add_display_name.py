"""Add users.display_name: the editable display name shown on a profile (AC-011),
separate from the immutable `username` used to look accounts up by URL and to sign in.

Revision ID: 0007
Revises: 0006
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0007"
down_revision: str | None = "0006"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.add_column("users", sa.Column("display_name", sa.String(50), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "display_name")
