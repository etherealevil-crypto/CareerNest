# CareerNest

CareerNest is a full-stack diploma-ready web service for job and internship search. The project is built as a monorepo and includes a modern React frontend, an Express REST API, PostgreSQL with Prisma ORM, JWT authorization, dashboards, moderation tools, and deployment instructions for GitHub Pages.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, Axios
- Backend: Node.js, Express.js, Prisma ORM, PostgreSQL, JWT
- Extras: file uploads, toast notifications, light/dark theme, pagination, live search

## Project structure

```text
career-nest-monorepo/
  frontend/   React application
  backend/    Express API + Prisma
  .env.example
  README.md
```

## Getting started

1. Copy `.env.example` values into:
   - `frontend/.env`
   - `backend/.env`
2. Install dependencies:

```bash
npm install
npm install --workspace frontend
npm install --workspace backend
```

3. Set up PostgreSQL and update `DATABASE_URL` in `backend/.env`.
4. Run Prisma:

```bash
npm run prisma:generate --workspace backend
npm run prisma:migrate --workspace backend -- --name init
npm run seed
```

5. Start the project:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:5000`.

## Deployment

### Recommended free stack

- Frontend: Vercel
- Backend: Render
- Database: Neon PostgreSQL

This combination keeps the whole project free for demo and diploma defense purposes while preserving the full stack: auth, chat, admin panel, moderation, applications, and profile data.

### 1. Database on Neon

1. Create a free project in Neon.
2. Copy the connection string.
3. Use it as `DATABASE_URL` for the backend.

### 2. Backend on Render

The repository already includes a ready-to-use [render.yaml](render.yaml).

1. Push the project to GitHub.
2. In Render, click `New` -> `Blueprint`.
3. Connect your GitHub repository and select this project.
4. Render will detect `render.yaml` and create the backend service automatically.
5. Set these environment variables in Render:

```text
CLIENT_URL=https://your-vercel-project.vercel.app
DATABASE_URL=your_neon_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
EMAIL_FROM=hello@careernest.dev
```

6. After the first deploy, copy the backend URL. It will look like:

```text
https://careernest-api.onrender.com
```

The API healthcheck is available at:

```text
https://careernest-api.onrender.com/api/health
```

### 3. Frontend on Vercel

1. In Vercel, click `Add New` -> `Project`.
2. Import the same GitHub repository.
3. Set `Root Directory` to:

```text
frontend
```

4. Add the frontend environment variable:

```text
FRONTEND_VITE_API_URL=https://your-render-backend.onrender.com/api
```

5. Deploy.

### 4. Final reconnect

After Vercel gives you the frontend URL:

1. Go back to Render.
2. Update `CLIENT_URL` to the final Vercel URL.
3. Trigger a redeploy of the backend if needed.

### GitHub Pages alternative

The frontend can also be published on GitHub Pages using the workflow in:

- [deploy-frontend-pages.yml](.github/workflows/deploy-frontend-pages.yml)

For GitHub Pages, add the repository variable:

```text
FRONTEND_VITE_API_URL=https://your-render-backend.onrender.com/api
```

GitHub Pages hosts only the frontend. The backend and PostgreSQL must still be deployed separately.

## Key features

- User registration and login
- Personal profile and resume upload
- Vacancy and internship search with filters
- Favorites and application history
- Employer dashboard and candidate status management
- Admin moderation, statistics, and logs
- Responsive UI with light and dark theme

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/vacancies`
- `POST /api/vacancies/:id/apply`
- `GET /api/favorites`
- `GET /api/admin/stats`

## Notes for diploma defense

- The project is structured as a realistic production service.
- UI contains separate flows for candidate, employer, and admin.
- Backend follows layered architecture: routes -> controllers -> services -> Prisma.
- Seed data is included for demonstration.
