// Cliente HTTP de NutriGear: UNA sola función que usan todas las páginas para hablar con el backend.
// Se encarga de: la URL base, enviar/recibir JSON, adjuntar el token JWT y reaccionar si el token ya no sirve (401).

// La URL del backend viene de una variable de entorno (archivo .env.local). Si no existe, usa localhost.
const URL_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";

const CLAVE_TOKEN = "nutrigear_token";

// ---------- token guardado en localStorage ----------
export function leerToken() {
  try {
    return localStorage.getItem(CLAVE_TOKEN);
  } catch {
    return null;
  }
}

export function guardarToken(token) {
  try {
    localStorage.setItem(CLAVE_TOKEN, token);
  } catch {
    // sin almacenamiento: la sesión no sobrevivirá a una recarga
  }
}

export function borrarToken() {
  try {
    localStorage.removeItem(CLAVE_TOKEN);
  } catch {
    // nada que hacer
  }
}

// ---------- reacción a un 401 ----------
// AuthContext registra aquí qué hacer cuando el backend dice "token inválido o vencido".
let alNoAutorizado = null;
export function configurarNoAutorizado(funcion) {
  alNoAutorizado = funcion;
}

// ---------- errores ----------
// Error propio: lleva el código HTTP (estado) y el mensaje que envió el backend.
// estado 0 significa "ni siquiera se pudo conectar con el servidor".
export class ErrorApi extends Error {
  constructor(estado, mensaje, errores = null) {
    super(mensaje);
    this.estado = estado;
    this.errores = errores; // errores por campo (400): { email: "...", password: "..." }
  }
}

// ---------- función base ----------
async function peticion(metodo, ruta, cuerpo) {
  const cabeceras = {};
  if (cuerpo !== undefined) cabeceras["Content-Type"] = "application/json";

  // Si hay token guardado, se envía en TODAS las peticiones: "Authorization: Bearer <token>"
  const token = leerToken();
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(URL_BASE + ruta, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    // fetch solo falla (rechaza) cuando no hay conexión o el backend está apagado
    throw new ErrorApi(0, "No se pudo conectar con el servidor. Revisa que el backend esté encendido.");
  }

  // 204 No Content (por ejemplo, tras un DELETE): no hay cuerpo que leer
  if (respuesta.status === 204) return null;

  let datos = null;
  try {
    datos = await respuesta.json();
  } catch {
    // la respuesta no traía JSON
  }

  if (!respuesta.ok) {
    // 401 con token guardado = el token venció o es inválido: se cierra la sesión
    if (respuesta.status === 401 && token && alNoAutorizado) alNoAutorizado();
    throw new ErrorApi(
      respuesta.status,
      datos?.mensaje || "Ocurrió un error al comunicarse con el servidor.",
      datos?.errores || null
    );
  }
  return datos;
}

// Atajos: api.get("/api/v1/productos"), api.post("/api/v1/auth/login", { ... }), etc.
export const api = {
  get: (ruta) => peticion("GET", ruta),
  post: (ruta, cuerpo) => peticion("POST", ruta, cuerpo),
  put: (ruta, cuerpo) => peticion("PUT", ruta, cuerpo),
  delete: (ruta) => peticion("DELETE", ruta),
};
