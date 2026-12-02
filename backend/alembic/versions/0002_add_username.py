"""Add users.username (AC-001, AC-002, AC-003): the unique handle chosen at signup.

Revision ID: 0002
Revises: 0001
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0002"
down_revision: str | None = "0001"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.add_column("users", sa.Column("username", sa.String(50), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "username")
