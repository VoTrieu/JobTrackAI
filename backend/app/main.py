from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router

app = FastAPI(title="JobTrackAI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # the Next.js dev server
    allow_credentials=True,
    allow_methods=["*"],   # GET, POST, PATCH, DELETE, OPTIONS...
    allow_headers=["*"],   # lets the browser send Authorization, Content-Type
)

app.include_router(api_router)


@app.get("/health")
def health_check():
    return {"status": "ok"}
