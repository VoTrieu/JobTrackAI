from fastapi import APIRouter

from app.api.routes import applications, auth

api_router = APIRouter(prefix="/api")
api_router.include_router(auth.router)
api_router.include_router(applications.router)
