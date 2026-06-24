from datetime import date, datetime, timezone
from enum import Enum
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from app.models.user import User


class ApplicationStatus(str, Enum):
    APPLIED = "applied"
    INTERVIEW = "interview"
    OFFER = "offer"
    REJECTED = "rejected"


class JobApplication(SQLModel, table=True):
    __tablename__ = "job_applications"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)

    company: str = Field(index=True)
    job_title: str = Field(index=True)
    location: str | None = None
    salary_min: int | None = None
    salary_max: int | None = None
    status: ApplicationStatus = Field(
        default=ApplicationStatus.APPLIED,
        index=True,
    )
    deadline: date | None = Field(default=None, index=True)
    job_link: str | None = None
    notes: str | None = None
    applied_at: date = Field(default_factory=date.today, index=True)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user: "User" = Relationship(back_populates="applications")