from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.api.deps import get_application_repository, get_current_user
from app.models.job_application import ApplicationStatus
from app.models.user import User
from app.repositories.job_application import JobApplicationRepository
from app.schemas.job_application import (
    ApplicationSortField,
    JobApplicationCreate,
    JobApplicationPage,
    JobApplicationRead,
    SortOrder,
)

router = APIRouter(prefix="/applications", tags=["applications"])


@router.post(
    "",
    response_model=JobApplicationRead,
    status_code=status.HTTP_201_CREATED,
)
def create_application(
    payload: JobApplicationCreate,
    current_user: User = Depends(get_current_user),
    repository: JobApplicationRepository = Depends(get_application_repository),
) -> JobApplicationRead:
    return repository.create(user_id=current_user.id, data=payload)


@router.get("", response_model=JobApplicationPage)
def list_applications(
    current_user: User = Depends(get_current_user),
    repository: JobApplicationRepository = Depends(get_application_repository),
    search: str | None = Query(default=None, max_length=255),
    satus_filter: ApplicationStatus | None = Query(default=None, alias="status"),
    sort_by: ApplicationSortField = Query(default=ApplicationSortField.created_at),
    order: SortOrder = Query(default=SortOrder.desc),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=10, ge=1, le=100),
) -> JobApplicationPage:
    items, total = repository.list(
        user_id=current_user.id,
        search=search,
        status=satus_filter,
        sort_by=sort_by,
        order=order,
        limit=size,
        offset=(page - 1) * size,
    )
    return JobApplicationPage(items=items, total=total, page=page, size=size)


@router.get("/{application_id}", response_model=JobApplicationRead)
def get_application(
    application_id: UUID,
    current_user: User = Depends(get_current_user),
    repository: JobApplicationRepository = Depends(get_application_repository),
) -> JobApplicationRead:
    application = repository.get(user_id=current_user.id, application_id=application_id)

    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job Application not found.",
        )
    return application
