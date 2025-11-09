# Campaign Tracker — One-Click Deploy

This repo contains a Node/Express backend that also serves the static frontend.
Deploying to Render will give you a single URL that works as a complete website.

## Local Run

```bash
cd backend
npm install
npm start
# open http://localhost:5000
```

## Deploy to Render (recommended)

1. Push this repository to GitHub.
2. On Render, click **New → Web Service**, connect your repo.
3. Use these settings:
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
4. After deploy, visit the provided URL. The frontend is served from `/frontend` inside the same app and calls `/api/*` on the same origin.

Alternatively, keep the included `render.yaml` and choose **Blueprint** on Render to auto-configure.