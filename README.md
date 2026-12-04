# Proyecto Base: Node.js + Express 5 + Sequelize

Plantilla backend moderna, *Docker-first* construida con **Node.js 24 LTS**, **ES Modules**, **Express 5**, **Sequelize** y **PostgreSQL**.

Está diseñada para desarrolladores que ya manejan Docker y buscan una arquitectura limpia para iniciar proyectos backend reales en dos escenarios: **levantando una base de datos nueva** o **conectándose a un contenedor PostgreSQL ya existente** en su entorno local.

---

## Stack y Características Principales

* **Runtime:** Node.js 24 LTS (`node:24-alpine`) con **ES Modules** (`"type": "module"`) y recarga nativa (`node --watch`, sin `nodemon`).
* **Framework HTTP:** **Express 5** con propagación nativa de errores asíncronos, `helmet` y `cors`.
* **Ecosistema Docker Dual:**
  * `docker-compose.yml`: Levanta la API + PostgreSQL 16 nuevo (con soporte opcional para dumps SQL en `./init-db`).
  * `docker-compose.external.yml`: Levanta únicamente la API y la conecta a una red Docker externa donde ya vive tu base de datos.
* **Configuración *Fail-Fast*:** `src/config/env.js` valida las variables de entorno al arranque antes de iniciar el servidor.
* **Conexión Resiliente:** `src/config/database.js` incluye lógica de reintentos (*retry logic*) al iniciar.
* **Puente ESM + Sequelize CLI:** `.sequelizerc` y `src/config/config.cjs` permiten ejecutar migraciones sin conflictos con ES Modules.
* **Pipeline Centralizado de Errores:** `ApiError` + `errorConverter` (traduce errores de Sequelize a `400`/`409`) + `errorHandler` (protege detalles internos en producción mediante `isOperational`).
* **Ciclo de Vida Seguro:** Endpoint `GET /health` conectado al *healthcheck* de Docker y apagado limpio (*Graceful Shutdown* ante `SIGTERM`/`SIGINT`).

---

## Estructura del Proyecto

```text
/
├── init-db/                      # Scripts .sql opcionales para inicializar una DB nueva
├── src/
│   ├── config/
│   │   ├── config.cjs            # Configuración CommonJS para Sequelize CLI
│   │   ├── database.js           # Instancia de Sequelize y conexión con reintentos
│   │   └── env.js                # Única fuente de verdad de variables de entorno
│   ├── controllers/              # Controladores HTTP (req/res)
│   ├── middleware/
│   │   └── error.middleware.js   # Conversión y manejo global de errores
│   ├── migrations/               # Migraciones de Sequelize (usar extensión .cjs)
│   ├── models/                   # Modelos de Sequelize
│   ├── routes/
│   │   └── index.js              # Router principal + endpoint /health
│   ├── services/                 # Lógica de negocio desacoplada de Express
│   ├── utils/
│   │   └── apiError.js           # Clase personalizada ApiError
│   ├── app.js                    # Configuración de Express (sin .listen, listo para tests)
│   └── server.js                 # Arranque de DB, servidor HTTP y Graceful Shutdown
├── .dockerignore
├── .env.example
├── .gitignore
├── .sequelizerc
├── Dockerfile
├── docker-compose.yml            # Modo 1: App + PostgreSQL nuevo
├── docker-compose.external.yml   # Modo 2: Solo App conectada a DB existente
└── package.json
```

---

## Prerrequisitos

* [Docker](https://docs.docker.com/get-docker/) y Docker Compose v2 (`docker compose`).
* No necesitas instalar Node.js ni PostgreSQL localmente para correr el proyecto.

---

## Inicio Rápido

### 1. Crea tu propio repositorio (sin apuntar al starter original)

**Opción recomendada (GitHub Template):**
1. Haz clic en el botón verde **"Use this template"** en la parte superior de este repositorio.
2. Crea tu repositorio nuevo y clónalo en tu máquina.

**Opción manual (si prefieres clonar directamente):**
```bash
git clone [https://github.com/](https://github.com/)<TU_USUARIO>/Node.js-Express-Starter-01.git mi-nuevo-backend
cd mi-nuevo-backend

# Desvincula el historial y el remoto del starter original
rm -rf .git
git init -b main
```

Verifica que el comando `git remote -v` en tu terminal no devuelva nada antes de vincular tu propio repositorio remoto (`git remote add origin <URL_DE_TU_REPO>`).

### 2. Configura tus variables de entorno y nombres de contenedor

1. Crea tu archivo `.env` a partir de la plantilla:
   ```bash
   cp .env.example .env
   ```
   Esto creará un archivo `.env` en la carpeta raíz:
   ```
   /ROOT
   ├── init-db/
   ├── src/
   │   ├── config/
   │   ├── controllers/         
   │   ├── middleware/
   │   ├── migrations/     
   │   ├── models/                
   │   ├── routes/
   │   ├── services/           
   │   ├── utils/
   │   ├── app.js               
   │   └── server.js        
   ├── .dockerignore
   ├── .env                 # <-- Este archivo
   ├── .env.example
   ├── .gitignore
   ├── .sequelizerc
   ├── Dockerfile
   ├── docker-compose.yml    # Modo 1: App + PostgreSQL nuevo
   ├── docker-compose.external.yml   # Modo 2: Solo App conectada a DB existente
   └── package.json
   ```
Que contiene las variables de entorno. Debe lucir así: 
```
# ==========================================
# Server Configuration
# ==========================================
NODE_ENV=development
PORT=8091

# ==========================================
# Database Configuration
# ==========================================
# Opción A: URL completa (prioritaria si se define; útil en producción/cloud)
# DATABASE_URL=postgres://postgres:postgres@db:5432/node_starter_db

# Opción B: Variables individuales (recomendado para Docker local)
# En Docker (Modo 1 - DB nueva): usa DB_HOST=db
# En Docker (Modo 2 - DB existente): usa el nombre del contenedor Postgres existente
DB_DIALECT=postgres
DB_HOST=db
DB_PORT=5432
DB_NAME=starter_db_01
DB_USER=postgres
DB_PASSWORD=root
DB_SSL=false

# ==========================================
# Docker External Mode (Solo para docker-compose.external.yml)
# ==========================================
# Nombre de la red Docker donde ya vive tu base de datos existente (Modo 2 de este README)
EXTERNAL_NETWORK_NAME=my-existing-network
```

2. **Personaliza `container_name`:** Si planeas correr varios proyectos basados en este **starter** al mismo tiempo, actualiza el campo `container_name` en `docker-compose.yml` (o `docker-compose.external.yml`) para evitar colisiones de nombres en Docker.

---

## Modos de Ejecución

### Modo 1: Base de datos propia (generada por defecto en este mismo proyecto)

Usa este modo si quieres que tu proyecto levante y gestione su propia instancia de PostgreSQL.

1. Verifica en tu `.env` que `DB_HOST=db` (coincide con el servicio `db` en `docker-compose.yml`), define tu `PORT` (por defecto `8080`) y deja `DATABASE_URL` comentada.
2. *(Opcional)* Si tienes un respaldo de base de datos  (`.sql` inicial), colócalo dentro de la carpeta `./init-db/`. PostgreSQL lo ejecutará automáticamente la primera vez que se cree el volumen.
3. Construye y levanta el entorno:
   ```bash
   docker compose up -d --build
   ```
4. Revisa los logs de arranque:
   ```bash
   docker compose logs -f app
   ```
   Deberías ver:
   ```text
   ✅ Conexión a PostgreSQL establecida correctamente.
   🚀 Servidor corriendo en http://localhost:8080 [development]
   ```

---

### Modo 2: Conectar a una base de datos existente en Docker

Usa este modo si ya tienes un contenedor PostgreSQL corriendo en tu entorno Docker y no deseas duplicarlo.

1. Averigua el nombre de la red donde vive tu contenedor de PostgreSQL existente:
   ```bash
   docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' <nombre_contenedor_postgres>
   ```
2. Configura tu archivo `.env`:
   * `DB_HOST`: El **nombre del contenedor** (o servicio) de tu PostgreSQL existente.
   * `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_PORT`: Las credenciales de esa base de datos.
   * `EXTERNAL_NETWORK_NAME`: El nombre de la red obtenida en el paso 1.
3. Levanta únicamente la aplicación usando el archivo externo:
   ```bash
   docker compose -f docker-compose.external.yml up -d --build
   ```

---

## Verificación de Salud y Errores

Reemplaza el valor `8080` en los siguientes ejemplos por el valor del `PORT` definido en tu `.env`.

### 1. Endpoint de salud (`/health`)
```bash
curl -i http://localhost:8080/health
```
Respuesta esperada (`200 OK`):
```json
{
  "status": "ok",
  "database": "connected",
  "uptime": 15,
  "timestamp": "2026-12-01T04:19:55.182Z"
}
```

### 2. Prueba del pipeline de errores (`404`)
```bash
curl -i http://localhost:8080/ruta-que-no-existe
```
Respuesta esperada (`404 Not Found`):
```json
{
  "status": "fail",
  "statusCode": 404,
  "message": "Ruta no encontrada: GET /ruta-que-no-existe",
  "stack": "..."
}
```
*(El campo `stack` solo se incluye cuando `NODE_ENV=development`.)*

---

## Base de Datos, Modelos y Migraciones (Sequelize CLI)

### Regla 1: Ejecuta siempre desde el contenedor
Como la base de datos vive dentro de la red de Docker, ejecuta los comandos de Sequelize dentro del contenedor de la aplicación *(si renombraste el servicio `app` en tu Compose, sustitúyelo por tu nombre)*:

```bash
# Ver estado de migraciones (Modo 1)
docker compose exec app npm run db:migrate:status

# Ejecutar migraciones pendientes (Modo 1)
docker compose exec app npm run db:migrate

# Revertir la última migración (Modo 1)
docker compose exec app npm run db:migrate:undo

# En Modo 2, agrega la bandera -f:
docker compose -f docker-compose.external.yml exec app npm run db:migrate:status
```

### Regla 2: Extensión `.cjs` en archivos de migración
Debido a que el proyecto usa ES Modules (`"type": "module"`), `sequelize-cli` requiere que las migraciones usen la extensión `.cjs`. Cuando generes una migración nueva:

```
docker compose exec app npx sequelize-cli migration:generate --name add-example
```

## ¿Tienes dudas?

No dudes en abrir un Issue en este repositorio, agregarme como colaborador a tu nuevo repositorio, 

O contactarme por correo ```martinezcjr1@gmail.com```.

Este README es solo para ayudarte a poner en marcha tu aplicación backend, pero si quieres llevar a término una API robusta con operaciones CRUD, puedes contacatrme.

¡Estaré feliz de ayudarte!
