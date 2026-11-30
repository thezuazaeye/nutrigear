# NutriGear – Frontend

Tienda online de suplementos y accesorios deportivos (Desarrollo Fullstack II, DUOC UC).
Aplicación **React + Vite** conectada por **API REST** a un backend **Spring Boot**.

- Sitio publicado (versión del frontend): <https://nutrigear-tau.vercel.app/> (Requiere el backend local encendido)
- Backend (API REST): <https://github.com/thezuazaeye/nutrigear-backend>

## Tecnologías
React 19 · Vite · React Router · React Bootstrap · Context API · `fetch` · JWT · Vitest + Testing Library

## Cómo ejecutarlo
Requisitos: Node.js 20 o superior y el [backend](https://github.com/thezuazaeye/nutrigear-backend) encendido (`./mvnw spring-boot:run`, en <http://localhost:8080>).

```bash
npm install
cp .env.example .env.local   # opcional: ajusta la URL del backend
npm run dev                  # http://localhost:5173
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:coverage` | Pruebas con informe de cobertura |
| `npm run lint` | Revisión de estilo (ESLint) |
| `npm run build` | Compilación para producción |

### Variables de entorno
| Variable | Uso |
|---|---|
| `VITE_API_URL` | URL base del backend. Por defecto `http://localhost:8080`. |

`.env.local` no se sube a GitHub; solo se versiona la plantilla `.env.example`.

## Cómo se conecta con el backend
Todas las llamadas pasan por `src/services/api.js` (cliente `fetch`):
1. Agrega el header `Authorization: Bearer <token>` cuando hay sesión.
2. Convierte las respuestas de error en un `ErrorApi` (con código y mensaje del backend).
3. Si el backend responde **401**, cierra la sesión automáticamente.

Flujo de login: `Login.jsx` → `AuthContext.iniciarSesion` → `POST /api/v1/auth/login` → se guarda el token en `localStorage` (`nutrigear_token`) y los datos del usuario (`nutrigear_sesion`). Al recargar, la sesión solo se recupera si el token no ha vencido.

Servicios por recurso: `productosApi.js`, `usuariosApi.js`, `boletasApi.js`.

## Roles y pantallas
| Rol | Acceso |
|---|---|
| Cliente | Tienda, carrito, compra y **Mis compras** |
| Vendedor | Panel: ver productos (solo lectura) y ver órdenes |
| Administrador | Panel completo: productos, usuarios y órdenes |

La visibilidad de rutas se controla con `RutaProtegida`, pero **la seguridad real está en el backend** (JWT + roles): aunque alguien manipule el frontend, la API rechaza lo que su rol no permite.

## Estructura
```
src/
├── components/   Header, Footer, ProductCard, RutaProtegida
├── context/      AuthContext (sesión y token), CarritoContext
├── data/         Imágenes, categorías y formato de precios
├── pages/        Páginas de la tienda; pages/admin = panel
├── services/     api.js (fetch) y servicios por recurso
├── utils/        Validaciones, formato de fechas y mensajes de error
└── tests/        Pruebas con backend simulado (fetch falso)
```

## Pruebas
Las pruebas simulan el backend reemplazando `fetch`, así que no necesitan el servidor encendido. Cubren login, rutas protegidas, catálogo, contacto, panel admin, compra, órdenes y el cliente `api.js`.
