# JobTrackAI

JobTrackAI is a full-stack job application tracker for managing applications, interviews, resumes, reminders, and AI-assisted response drafts.

## Technology

- Frontend: Next.js, TypeScript, Tailwind CSS, shadcn/ui, React Hook Form, Zod
- Backend: FastAPI, SQLModel, PostgreSQL, Alembic, JWT authentication

## Repository layout

```text
frontend/    Next.js application
backend/     FastAPI application
```

## Backend setup

From the `backend` directory, create an isolated Python environment and install dependencies:

```zsh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

Start the API during development:

```zsh
uvicorn app.main:app --reload
```

The health check is available at [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health).

## Environment variables

Create `backend/.env` when database and authentication configuration are introduced. Do not commit this file. A committed `backend/.env.example` will document required variables without secrets.

## Planned capabilities

- JWT registration and login
- Job application CRUD, search, filtering, sorting, and pagination
- Dashboard analytics
- Resume and profile management
- Follow-up and interview reminders
- AI-assisted application response drafts
