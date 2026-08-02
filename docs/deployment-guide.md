# Deployment guide (platform-agnostic)

1. Provision a machine (VPS or cloud VM) with Docker + Docker Compose.
2. Copy `docker-compose.prod.yml` and a `.env` file to the server. Never
   commit `.env` — generate fresh production secrets, don't reuse dev ones.
3. Build and start:
   ```
   docker compose -f docker-compose.prod.yml up -d --build
   ```
4. Run migrations:
   ```
   docker compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy
   ```
5. Seed roles/permissions/default admin, then change the admin password
   immediately:
   ```
   docker compose -f docker-compose.prod.yml exec backend npm run seed
   ```
6. Put Nginx or Caddy in front for TLS (Let's Encrypt) if not using a managed
   load balancer.
7. Set up automated Postgres backups (`pg_dump` on a cron, shipped to object
   storage) before going live with real data.

Use `prisma migrate deploy` in production — never `prisma migrate dev`,
which is interactive and meant for local iteration only.
