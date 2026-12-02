# John Mitch B. Cainglet — Portfolio

A responsive IT portfolio built with FastAPI, HTML, CSS, and JavaScript. It showcases John Mitch's skills, projects, education, resume, and contact form, with an animated Matrix-style background and an admin dashboard for managing portfolio content.

## Run locally

Requirements: Python 3.11 or later.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
Copy-Item .env.example .env
```

Set a private, random `SECRET_KEY` in `.env`, then run:

```powershell
python -m alembic upgrade head
python -m uvicorn app.main:app --reload
```

Open `http://localhost:8000`. Keep `.env` and the local database private; never commit credentials.

## Deployment

The project includes Vercel configuration and Docker files. See the deployment notes in the repository before publishing to a hosting provider. Configure production environment variables and a persistent PostgreSQL database before deploying.
