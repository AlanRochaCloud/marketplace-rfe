# Marketplace RFE (MVP)

Monorepo: **backend** (Node.js + Express + TypeScript + Prisma), **web** (Next.js + Tailwind), **mobile** (Flutter + SQLite offline).

## Requisitos

- Node.js 20+
- Docker Desktop (PostgreSQL + Redis) o instancias locales
- npm 10+

## Puesta en marcha local (< 10 minutos)

1. **Clonar / abrir** esta carpeta en tu IDE.

2. **Variables de entorno**

   ```bash
   copy .env.example .env
   copy .env backend\.env
   ```

   El backend carga `.env` desde la carpeta `backend` al ejecutar `npm run dev` ahí. Edita puertos o secretos en ambos si usas Docker y desarrollo local.

3. **Levantar bases de datos**

   ```bash
   docker compose up -d postgres redis
   ```

4. **Backend**

   ```bash
   cd backend
   npm install
   npx prisma migrate dev --name init
   npm run prisma:seed
   npm run dev
   ```

   API en `http://localhost:4000` (health: `GET /health`).

5. **Web (otra terminal)**

   ```bash
   cd web
   npm install
   npm run dev
   ```

   App en `http://localhost:3000`.

6. **Usuario de prueba (seed)**

   | Rol        | Email              | Contraseña |
   | ---------- | ------------------ | ---------- |
   | Importador | importador@demo.mx | Demo1234!  |
   | RFE        | rfe@demo.mx        | Demo1234!  |
   | Admin      | admin@demo.mx      | Demo1234!  |

## App móvil (Flutter)

La primera vez, genera carpetas de plataforma en el mismo directorio (conserva `lib/`):

```bash
cd mobile/rfe_marketplace
flutter create . --project-name rfe_marketplace
flutter pub get
flutter run
```

En el emulador Android, `10.0.2.2` apunta a `localhost` de tu PC (`SyncService`).

## Docker (todo el stack)

Con `.env` configurado:

```bash
docker compose up --build
```

Nota: la primera vez el backend debe ejecutar migraciones dentro del contenedor (ver `docs/DESPLEGUE.md`).

## Pruebas

```bash
cd backend && npm test
cd web && npm test
```

## Documentación adicional

- `docs/INTEGRACIONES.md` — SAT, DOF, CAAAREM (límites y alternativas)
- `docs/DESPLEGUE.md` — producción, Railway/Vercel
- `docs/COSTOS.md` — estimación mensual
- `docs/PROPIEDAD_INTELECTUAL.md` — INDAUTOR / IMPI (orientación)

## Aviso legal

Este software es un **esqueleto técnico**. La verificación fiscal (IMMEX, Anexo 24, cuotas compensatorias) debe validarse con asesoría legal y con los servicios oficiales del SAT / SE. No sustituye obligaciones ante autoridad.
