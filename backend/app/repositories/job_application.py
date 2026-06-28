from datetime import datetime, timezone
from uuid import UUID

from sqlmodel import Session, select, col, func, or_
from app.models.job_application import JobApplication, ApplicationStatus
from app.schemas.job_application import (
    ApplicationSortField,
    SortOrder,
    JobApplicationCreate,
    JobApplicationUpdate,
)

SORTABLE_COLUMNS = {
    ApplicationSortField.created_at: JobApplication.created_at,
    ApplicationSortField.applied_at: JobApplication.applied_at,
    ApplicationSortField.deadline: JobApplication.deadline,
    ApplicationSortField.company: JobApplication.company,
    ApplicationSortField.job_title: JobApplication.job_title,
    ApplicationSortField.salary_min: JobApplication.salary_min,
    ApplicationSortField.salary_max: JobApplication.salary_max,
}


class JobApplicationRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def create(self, *, user_id: UUID, data: JobApplicationCreate) -> JobApplication:
        application = JobApplication(
            **data.model_dump(exclude_none=True), user_id=user_id
        )

        self.session.add(application)
        self.session.commit()
        self.session.refresh(application)
        return application

    def get(self, *, user_id: UUID, application_id: UUID) -> JobApplication | None:
        statement = select(JobApplication).where(
            JobApplication.id == application_id, JobApplication.user_id == user_id
        )
        return self.session.exec(statement).first()

    def list(
        self,
        *,
        user_id: UUID,
        search: str | None = None,
        status: ApplicationStatus | None = None,
        sort_by: ApplicationSortField = ApplicationSortField.created_at,
        order: SortOrder = SortOrder.desc,
        limit: int = 10,
        offset: int = 0,
    ) -> tuple[list[JobApplication], int]:
        statement = select(JobApplication).where(JobApplication.user_id == user_id)

        if status is not None:
            statement = statement.where(JobApplication.status == status)

        if search:
            pattern = f"%{search}%"
            statement = statement.where(
                or_(
                    col(JobApplication.company).ilike(pattern),
                    col(JobApplication.job_title).ilike(pattern)
                )
            )

        total = self.session.exec(
            select(func.count()).select_from(statement.subquery())
        ).one()

        sort_column = SORTABLE_COLUMNS[sort_by]
        sort_column = sort_column.desc() if order == SortOrder.desc else sort_column.asc()
        statement = statement.order_by(sort_column).offset(offset).limit(limit)

        items = self.session.exec(statement).all()

        return list(items), total

    def update(self, *, application: JobApplication, data: JobApplicationUpdate) -> JobApplication:
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(application, field, value)
        
        application.updated_at = datetime.now(timezone.utc)

        self.session.add(application)
        self.session.commit()
        self.session.refresh(application)
        return application
    
    def delete(self, *, application: JobApplication) -> None:
        self.session.delete(application)
        self.session.commit()

        


