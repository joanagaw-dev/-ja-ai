"""Add Firebase project namespace to conversation ownership."""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_firebase_project_ownership"
down_revision: Union[str, None] = "0001_initial_conversations"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Nullable preserves access to legacy conversations for the configured primary project.
    op.add_column(
        "conversations",
        sa.Column("owner_project_id", sa.String(length=128), nullable=True),
    )
    op.create_index(
        "ix_conversations_owner_project_id",
        "conversations",
        ["owner_project_id"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("ix_conversations_owner_project_id", table_name="conversations")
    op.drop_column("conversations", "owner_project_id")
