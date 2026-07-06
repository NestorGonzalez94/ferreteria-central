# Ferretería Central

E-commerce full-stack para una ferretería, con catálogo filtrable, autenticación mediante Google y panel administrativo para gestionar productos y categorías.

## Características

- Catálogo responsive con búsqueda y filtros por categoría.
- Tema claro y oscuro persistente.
- Login con Google OAuth 2.0.
- Rol administrador restringido por correo autorizado.
- CRUD de productos y categorías.
- Imágenes WebP optimizadas y carga diferida.
- API documentada automáticamente con OpenAPI.
- Migraciones versionadas con Alembic.
- Pruebas y compilación automática mediante GitHub Actions.

## Arquitectura

```mermaid
flowchart LR
    UI[React + Vite<br/>GitHub Pages] --> GW[Node.js + Express<br/>Render]
    GW -->|JWT interno| API[FastAPI<br/>Render]
    API --> DB[(PostgreSQL<br/>Supabase)]
    GW --> DB
    GOOGLE[Google OAuth] --> GW
```

Express funciona como gateway público: administra sesiones y OAuth, y firma tokens de corta duración para FastAPI. FastAPI concentra el dominio del catálogo y el CRUD. Esta separación permite mostrar una arquitectura de servicios sin exponer directamente la API de administración.

## Tecnologías

| Capa | Tecnologías |
| --- | --- |
| Frontend | React 19, Vite, CSS, Lucide |
| Gateway | Node.js, Express, Passport, JWT |
| API | Python, FastAPI, SQLAlchemy, Alembic |
| Datos | PostgreSQL |
| CI/CD | GitHub Actions, GitHub Pages, Render |

## Ejecución local

Requisitos: Node.js 22, Python 3.11+ y PostgreSQL 16+.

```bash
git clone <URL_DEL_REPOSITORIO>
cd <NOMBRE_DEL_REPOSITORIO>
cp .env.example .env
npm --prefix client ci
npm --prefix server ci
```

Creá la base y el usuario desde `psql`:

```sql
CREATE USER ferreteria WITH PASSWORD 'ferreteria_local';
CREATE DATABASE ferreteria OWNER ferreteria;
```

Prepará FastAPI:

```bash
cd api
py -m venv .venv                 # Git Bash en Windows
source .venv/Scripts/activate
python -m pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Si ya utilizabas la base creada por una versión anterior del proyecto, registrá la migración existente una sola vez con `alembic stamp head`.

En otras dos terminales:

```bash
cd server && npm run dev
```

```bash
cd client && npm run dev
```

Abrí [http://localhost:5173](http://localhost:5173). La documentación de la API queda en [http://localhost:8000/docs](http://localhost:8000/docs).

## Variables de entorno

Copiá `.env.example` como `.env`. Las variables imprescindibles para producción son:

- `DATABASE_URL`: conexión PostgreSQL.
- `JWT_SECRET` y `SESSION_SECRET`: secretos largos e independientes.
- `ADMIN_EMAIL`: Gmail habilitado como administrador.
- `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`: credenciales OAuth.
- `GOOGLE_CALLBACK_URL`: callback público del gateway.
- `CLIENT_URL`: URL pública de GitHub Pages.
- `FASTAPI_URL`: URL interna o pública del servicio FastAPI.

Nunca publiques `.env`; el repositorio sólo incluye `.env.example`.

## Despliegue

### 1. Supabase

Creá un proyecto y copiá la conexión **Session pooler** en puerto `5432`. Render utiliza IPv4 y la conexión directa gratuita de Supabase puede requerir IPv6. Guardá esa URL como `DATABASE_URL` en ambos servicios de Render.

Las migraciones activan RLS en las tablas públicas sin crear políticas para `anon` o `authenticated`. El catálogo se consume exclusivamente mediante FastAPI; la conexión backend propietaria conserva acceso.

### 2. Render

El archivo `render.yaml` define los servicios `ferreteria-api` y `ferreteria-gateway`. Creá un Blueprint desde el repositorio y completá las variables marcadas como secretas. Usá la URL pública de FastAPI en `FASTAPI_URL` y la URL de Pages en `CLIENT_URL`.

### 3. Google OAuth

En Google Cloud configurá como URI autorizada:

```text
https://TU-GATEWAY.onrender.com/auth/google/callback
```

Copiá la misma URL en `GOOGLE_CALLBACK_URL`. En producción, `DEV_AUTH_BYPASS` queda deshabilitado automáticamente.

### 4. GitHub Pages

En el repositorio configurá:

1. `Settings → Pages → Source → GitHub Actions`.
2. `Settings → Secrets and variables → Actions → Variables`.
3. Creá `VITE_API_URL` con la URL del gateway de Render.

El workflow `pages.yml` compila Vite con la ruta base del repositorio y publica el contenido de `client/dist`.

## Calidad y seguridad

```bash
npm --prefix client run build
npm --prefix server audit --omit=dev
cd api && pytest
```

- Cookies `HttpOnly`, `Secure` y `SameSite=None` en producción.
- Sesiones persistentes en el esquema privado de PostgreSQL.
- Bypass de administrador disponible únicamente en desarrollo.
- Secretos de producción validados al iniciar los servicios.
- Dependencias fijadas mediante lockfiles.

## Licencia

[MIT](LICENSE)
