# PLC ERP

PLC ERP is a monorepo for a PLC that imports pulp, manages warehouse stock, runs sales and finance operations, and tracks reporting in one system.

## What’s in the repo

- `apps/backend`: Express, Prisma, PostgreSQL, authentication, business APIs
- `apps/frontend`: React, Vite, Tailwind, dashboard and module UI
- `packages/shared-types`: shared TypeScript types between frontend and backend
- `docs`: deployment notes, roadmap, and known gaps

## Prerequisites

- Node.js 20.x
- npm 10+
- Docker Desktop with Compose
- PostgreSQL only if you want to run outside Docker

## Quick Start With Docker

Use Docker if you want the full stack running with one command.

1. Copy the root environment file:
   ```bash
   copy .env.example .env
   ```
2. Start the stack from the repo root:
   ```bash
   npm run docker:up
   ```
3. Open the frontend:
   ```text
   http://localhost:8080
   ```
4. Open the backend health check:
   ```text
   http://localhost:4000/health
   ```
5. Stop the stack when you are done:
   ```bash
   npm run docker:down
   ```

The default seeded admin account is:

- Email: `admin@eazope-erp.local`
- Password: `ChangeMe123!`

## Local Development

If you want to run the apps directly on your machine instead of Docker, use the commands below.

1. Install dependencies from the repo root:
   ```bash
   npm install
   ```
2. Copy the backend environment file:
   ```bash
   copy apps/backend/.env.example apps/backend/.env
   ```
3. Run database migrations:
   ```bash
   npm run db:migrate
   ```
4. Seed the default roles, permissions, and admin user:
   ```bash
   npm run db:seed
   ```

## Commands By Directory

### Repo root

Run these from `c:\Users\miki\OneDrive\Desktop\Folders\projects\plc-erp`.

- `npm install` - install all workspace dependencies
- `npm run dev:backend` - start the backend in development mode
- `npm run dev:frontend` - start the frontend in development mode
- `npm run build:backend` - build the backend workspace
- `npm run build:frontend` - build the frontend workspace
- `npm run db:migrate` - run backend migrations
- `npm run db:seed` - seed backend data
- `npm run test:backend` - run backend tests
- `npm run docker:up` - build and start the Docker stack
- `npm run docker:down` - stop the Docker stack
- `npm run docker:logs` - stream Docker Compose logs
- `npm run lint` - run lint scripts in every workspace that exposes one

### `apps/backend`

Run these from `c:\Users\miki\OneDrive\Desktop\Folders\projects\plc-erp\apps\backend` if you want to work only on the backend package.

- `npm install` - install backend dependencies only when working outside workspaces
- `npm run dev` - watch `src/app.ts` with `tsx`
- `npm run build` - compile TypeScript to `dist`
- `npm run start` - run the compiled backend from `dist/src/app.js`
- `npm run migrate` - create and apply a Prisma migration locally
- `npm run migrate:deploy` - apply existing migrations in Docker or production
- `npm run seed` - run the Prisma seed script
- `npm run test` - run Vitest
- `npm run lint` - lint backend TypeScript files

### `apps/frontend`

Run these from `c:\Users\miki\OneDrive\Desktop\Folders\projects\plc-erp\apps\frontend`.

- `npm install` - install frontend dependencies only when working outside workspaces
- `npm run dev` - start the Vite dev server
- `npm run build` - type-check and build the frontend for production
- `npm run preview` - preview the production build locally
- `npm run lint` - lint frontend TypeScript and React files

### `packages/shared-types`

Run these from `c:\Users\miki\OneDrive\Desktop\Folders\projects\plc-erp\packages\shared-types`.

- This package only exports shared TypeScript types.
- There are no package-specific scripts right now.
- Changes here are consumed by both frontend and backend through the workspace dependency `@plc-erp/shared-types`.

## Environment Files

- Root `.env` is used by Docker Compose
- `apps/backend/.env` is used for local backend development and Prisma commands
- `apps/frontend/.env` is optional and only needed if you want to override the API base URL in local frontend development

## Docker Notes

- The local stack starts PostgreSQL, backend, frontend, and a test database container.
- The frontend is served by nginx and proxies `/api` requests to the backend container.
- The backend container runs migrations before starting the server.

## Project Status

- Auth, dashboard shell, module navigation, and admin user management are in place
- Backend and frontend are both runnable in Docker
- Real operational screens still need to be wired to live procurement, inventory, sales, and finance data

## Useful Links

- [Deployment guide](docs/deployment-guide.md)
- [Known gaps](docs/known-gaps.md)
- [Roadmap](docs/roadmap.md)

## Simple Run Steps

1. Start the database, backend, and frontend together:
   ```bash
   npm run docker:up
   ```
2. Open the frontend in your browser:
   ```text
   http://localhost:8080
   ```
3. Check the backend API:
   ```text
   http://localhost:4000/health
   ```
4. Stop everything when you are done:
   ```bash
   npm run docker:down
   ```
