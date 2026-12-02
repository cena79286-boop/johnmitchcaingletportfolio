# John Mitch B. Cainglet — Portfolio

A responsive IT portfolio built with FastAPI, HTML, CSS, and JavaScript. It showcases John Mitch's skills, projects, education, resume, and contact form, with an animated Matrix-style background and an admin dashboard for managing portfolio content.

## Run locally

To preview the database-free portfolio, use Python 3.11 or later:

```powershell
python -m http.server 8000 --directory public
```

Open `http://localhost:8000`. The static portfolio uses `public/data/site.json`, opens the visitor's email app for contact, and does not need a database, server, or environment variables.

## Deployment

In Vercel, set **Root Directory** to `public`, **Framework Preset** to `Other`, **Build Command** to empty, and **Output Directory** to `.`. Then redeploy. This makes Vercel serve only the static files; no database or environment variables are required. The contact link opens an email to John Mitch. Admin editing, stored contact submissions, and the server-backed chatbot are not part of this static deployment.

The FastAPI admin/backend files remain available for optional local development, but are not used by the Vercel deployment.
