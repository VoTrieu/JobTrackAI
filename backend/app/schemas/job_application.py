from enum import Enum
from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.job_application import ApplicationStatus

class ApplicationSortField(str, Enum):
    created_at = "created_at"
    applied_at = "applied_at"
    deadline = "deadline"
    company = "company"
    job_title = "job_title"
    salary_min = "salary_min"
    salary_max = "salary_max"

class SortOrder(str, Enum):
    asc = "asc"
    desc = "desc"

class JobApplicationCreate(BaseModel):
    company: str = Field(min_length=1, max_length=255)
    job_title: str = Field(min_length=1, max_length=255)
    location: str | None = Field(default=None, max_length=255)
    salary_min: int | None = Field(default=None, ge=0)
    salary_max: int | None = Field(default=None, ge=0)
    status: ApplicationStatus = ApplicationStatus.APPLIED
    deadline: date | None = None
    job_link: str | None = Field(default=None, max_length=2048)
    notes: str | None = None
    applied_at: date | None = None  # defaults to today in the model if omitted

    @model_validator(mode="after")
    def check_salary_range(self) -> "JobApplicationCreate":
        if (
            self.salary_min is not None
            and self.salary_max is not None
            and self.salary_max < self.salary_min
        ):
            raise ValueError("salary_max must be greater than or equal to salary_min")
        return self


class JobApplicationUpdate(BaseModel):
    # Every field optional: PATCH lets the client send only what changes.
    company: str | None = Field(default=None, min_length=1, max_length=255)
    job_title: str | None = Field(default=None, min_length=1, max_length=255)
    location: str | None = Field(default=None, max_length=255)
    salary_min: int | None = Field(default=None, ge=0)
    salary_max: int | None = Field(default=None, ge=0)
    status: ApplicationStatus | None = None
    deadline: date | None = None
    job_link: str | None = Field(default=None, max_length=2048)
    notes: str | None = None
    applied_at: date | None = None


class JobApplicationRead(BaseModel):
    id: UUID
    user_id: UUID
    company: str
    job_title: str
    location: str | None
    salary_min: int | None
    salary_max: int | None
    status: ApplicationStatus
    deadline: date | None
    job_link: str | None
    notes: str | None
    applied_at: date
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class JobApplicationPage(BaseModel):
    items: list[JobApplicationRead]
    total: int
    page: int
    size: int