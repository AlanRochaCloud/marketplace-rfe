# Despliegue (Docker, Railway, Vercel)

## Variables de entorno

- **Backend:** `DATABASE_URL`, `JWT_SECRET`, `REDIS_URL` (opcional), `CORS_ORIGIN` (origen del front), `PORT`.
- **Web:** `NEXT_PUBLIC_API_URL` (URL pública del API, **debe definirse en build** si usas Docker para el front).

## Docker Compose (local / VPS)

1. Copia `.env.example` a `.env` y ajusta secretos.
2. `docker compose up --build`
3. **Migraciones:** el `Dockerfile` del backend ejecuta `prisma migrate deploy` al arrancar. La primera vez, asegúrate de que la carpeta `prisma/migrations` esté en la imagen (ya incluida).

### Producción

- Usa HTTPS (TLS 1.3) delante del contenedor (reverse proxy: Caddy, Traefik, nginx).
- Rota `JWT_SECRET` y credenciales de base de datos.
- Habilita backups automáticos de PostgreSQL.

## Railway (backend + Postgres + Redis)

1. Crea proyecto y servicio desde el repo (carpeta `backend`).
2. Añade plugin **PostgreSQL** y **Redis** (opcional).
3. Variables: `DATABASE_URL` la proporciona Railway; pega `JWT_SECRET` y `CORS_ORIGIN` (URL del front).
4. Comando de arranque: `npx prisma migrate deploy && node dist/index.js` (o el que uses tras `npm run build`).

## Vercel (solo frontend Next.js)

1. Importa el repo, **root directory** `web`.
2. Variable de entorno `NEXT_PUBLIC_API_URL` apuntando al API público (Railway u otro).
3. El backend **no** debe depender de Vercel para Postgres (usar Railway/Supabase/managed DB).

## Semillas (datos demo)

Tras migraciones: `cd backend && npm run prisma:seed` (solo entornos no productivos o con control estricto).
