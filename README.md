# Reto final: Expedientes clínicos

Aplicación web full stack para que médicos administren los expedientes de sus pacientes.
Frontend en React, backend en Node.js con Express, base de datos MongoDB y autenticación con JWT.

## Cómo ejecutarla
1. Instala Node.js (versión 20 o superior) y ten MongoDB en ejecución, o una URL de MongoDB Atlas.
2. Instala las dependencias: `npm install`
3. Copia `.env.example` como `.env` y completa los valores.
4. Inicia el servidor: `npm start`
5. Abre http://localhost:3000

Al conectarse por primera vez se crea el administrador con los datos de `ADMIN_*` y tres pacientes de ejemplo. Los médicos se registran desde la pantalla "Regístrate".

## Variables de entorno (`.env`)
- `MONGO_URI`: cadena de conexión a MongoDB
- `JWT_SECRET`: clave para firmar los tokens
- `JWT_EXPIRES`: duración del token (por ejemplo, `2h`)
- `ADMIN_NOMBRE`, `ADMIN_CORREO`, `ADMIN_PASSWORD`: datos del administrador inicial

## Pruebas
`npm test`

## Frontend
El código fuente está en `client/` y la versión compilada en `public/`. Para recompilarlo: `npm run build:client`.
