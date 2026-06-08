# Book Tracker

Book Tracker es una aplicacion sencilla para registrar libros y dar seguimiento a su estado de lectura. El proyecto incluye un frontend en React con Vite, un backend en Flask, una base de datos PostgreSQL y consumo de la API publica de Open Library para buscar libros por titulo, autor o palabra clave.

## Objetivo del proyecto

El objetivo es tener una aplicacion web basica y facil de entender para practicar:

- Creacion de un frontend con React y Vite.
- Creacion de un backend con Flask.
- Conexion a PostgreSQL usando una variable `DATABASE_URL`.
- Operaciones CRUD sobre una tabla `books`.
- Consumo de una API externa.
- Uso de JSON para comunicar frontend, backend y herramientas como Postman.

## Tecnologias usadas

- Python
- JavaScript
- React
- Vite
- Axios
- Flask
- PostgreSQL
- psycopg2-binary
- flask-cors
- python-dotenv
- requests
- Docker Compose
- Open Library API

## Estructura del proyecto

```txt
book-tracker/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── booksApi.js
│   │   ├── components/
│   │   │   ├── BookCard.jsx
│   │   │   ├── SavedBooks.jsx
│   │   │   └── SearchBooks.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Frontend

El frontend esta creado con React y Vite. Su objetivo es dar una interfaz sencilla para buscar libros, guardar libros en la base de datos y administrar los libros guardados.

Archivo principal:

```txt
frontend/src/App.jsx
```

Componentes principales:

| Archivo | Responsabilidad |
| --- | --- |
| `src/api/booksApi.js` | Centraliza las llamadas HTTP al backend usando Axios |
| `src/components/SearchBooks.jsx` | Permite buscar libros en Open Library desde el backend |
| `src/components/BookCard.jsx` | Muestra una tarjeta de libro para resultados y libros guardados |
| `src/components/SavedBooks.jsx` | Carga y muestra los libros guardados en PostgreSQL |
| `src/App.jsx` | Une el buscador y la biblioteca guardada |

### Funcionalidades del frontend

- Buscar libros usando `/api/books/search?q=`.
- Mostrar resultados con titulo, autor, anio y portada.
- Guardar un libro encontrado con `POST /api/books`.
- Mostrar libros guardados usando `GET /api/books`.
- Seleccionar un libro guardado para editarlo.
- Actualizar `status` y `notes` usando `PUT /api/books/:id`.
- Eliminar libros usando `DELETE /api/books/:id`.
- Cerrar el libro seleccionado con una `x` en la esquina superior de la tarjeta.
- Cerrar el libro seleccionado al hacer clic fuera de la tarjeta.

### Conexion con el backend

El archivo `frontend/src/api/booksApi.js` define la URL del backend:

```js
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'
```

Se usa `127.0.0.1` porque en algunas Macs `localhost:5000` puede responder con AirPlay/AirTunes en lugar de Flask.

Si se quiere cambiar la URL del backend, se puede crear una variable de entorno de Vite:

```env
VITE_API_URL=http://127.0.0.1:5000
```

## Base de datos

La base de datos se levanta con Docker Compose usando PostgreSQL.

Archivo principal:

```txt
docker-compose.yml
```

Configuracion actual:

- Usuario: definido por `POSTGRES_USER`
- Password: definido por `POSTGRES_PASSWORD`
- Base de datos: definida por `POSTGRES_DB`
- Puerto local: definido por `POSTGRES_PORT`
- Puerto interno de PostgreSQL: `5432`

Docker Compose lee estas variables desde el archivo `.env` de la raiz del proyecto:

```env
POSTGRES_USER=user
POSTGRES_PASSWORD=change_me
POSTGRES_DB=books_db
POSTGRES_PORT=5433
```

La conexion del backend se configura en `backend/.env`:

```env
DATABASE_URL=postgresql://user:change_me@localhost:5433/books_db
```

## Tabla `books`

El backend crea automaticamente la tabla `books` al iniciar la aplicacion si todavia no existe.

Campos:

| Campo | Tipo | Descripcion |
| --- | --- | --- |
| `id` | SERIAL | Identificador unico del libro |
| `title` | VARCHAR(255) | Titulo del libro |
| `author` | VARCHAR(255) | Autor del libro |
| `year` | INTEGER | Anio de publicacion |
| `cover_url` | TEXT | URL de la portada |
| `status` | VARCHAR(50) | Estado de lectura |
| `notes` | TEXT | Notas personales |
| `created_at` | TIMESTAMP | Fecha de creacion del registro |

## Como ejecutar el proyecto

### 1. Levantar PostgreSQL

Desde la raiz del proyecto:

```bash
docker compose up -d
```

### 2. Entrar al backend

```bash
cd backend
```

### 3. Crear o activar el entorno virtual

Si ya existe `.venv`:

```bash
source .venv/bin/activate
```

Si no existe:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 4. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 5. Ejecutar Flask

```bash
python app.py
```

Por defecto corre en:

```txt
http://127.0.0.1:5000
```

Si el puerto `5000` esta ocupado, se puede usar otro puerto:

```bash
PORT=5001 python app.py
```

### 6. Ejecutar el frontend

En otra terminal, desde la raiz del proyecto:

```bash
cd frontend
npm install
npm run dev
```

Vite normalmente corre en:

```txt
http://127.0.0.1:5173
```

Para probar la aplicacion completa, PostgreSQL, Flask y Vite deben estar corriendo al mismo tiempo.

## Endpoints disponibles

### Health check

Verifica que el backend pueda conectarse a PostgreSQL.

```http
GET /health
```

Respuesta esperada:

```json
{
  "status": "ok",
  "database_time": "2026-06-08 23:18:03.039812+00:00"
}
```

### Obtener todos los libros

```http
GET /api/books
```

Respuesta:

```json
[
  {
    "id": 1,
    "title": "Atomic Habits",
    "author": "James Clear",
    "year": 2018,
    "cover_url": "https://covers.openlibrary.org/b/id/123456-M.jpg",
    "status": "reading",
    "notes": "Leer un capitulo por dia",
    "created_at": "2026-06-08T23:18:23.364397"
  }
]
```

### Buscar libros en Open Library

```http
GET /api/books/search?q=atomic habits
```

El backend consulta:

```txt
https://openlibrary.org/search.json
```

Respuesta:

```json
[
  {
    "title": "Atomic Habits",
    "author": "James Clear",
    "year": 2018,
    "cover_url": "https://covers.openlibrary.org/b/id/123456-M.jpg"
  }
]
```

### Crear un libro

```http
POST /api/books
Content-Type: application/json
```

Body:

```json
{
  "title": "Atomic Habits",
  "author": "James Clear",
  "year": 2018,
  "cover_url": "https://covers.openlibrary.org/b/id/123456-M.jpg",
  "status": "reading",
  "notes": "Leer un capitulo por dia"
}
```

### Actualizar un libro

```http
PUT /api/books/1
Content-Type: application/json
```

Body:

```json
{
  "title": "Atomic Habits",
  "author": "James Clear",
  "year": 2018,
  "cover_url": "https://covers.openlibrary.org/b/id/123456-M.jpg",
  "status": "finished",
  "notes": "Terminado. Muy util para crear habitos."
}
```

### Eliminar un libro

```http
DELETE /api/books/1
```

Respuesta:

```json
{
  "message": "Libro eliminado correctamente"
}
```

## Estados sugeridos para `status`

El campo `status` es texto libre, pero se recomienda usar valores consistentes:

- `to_read`: pendiente por leer
- `reading`: en lectura
- `finished`: terminado
- `paused`: pausado

## Notas importantes

- El archivo `.env` no debe subirse a un repositorio publico porque puede contener credenciales.
- El proyecto incluye `.env.example` y `backend/.env.example` como plantillas seguras para GitHub.
- El backend usa CORS para permitir peticiones desde un frontend.
- La API de Open Library se usa solo para buscar informacion; los libros guardados quedan en PostgreSQL.
- El frontend usa Axios para comunicarse con el backend Flask.
- Este proyecto esta pensado como una base sencilla para aprendizaje, no como una API lista para produccion.
