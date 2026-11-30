import { createContext, useContext, useEffect, useState } from "react";
import { api, borrarToken, configurarNoAutorizado, guardarToken, leerToken } from "../services/api";

const AuthContext = createContext(null);
const CLAVE_SESION = "nutrigear_sesion";

// ---------- utilidades ----------

// Un JWT son 3 partes separadas por puntos: cabecera.contenido.firma.
// El contenido (payload) está en Base64 y trae "exp" (fecha de vencimiento en segundos).
function vencimientoDelToken(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)).exp * 1000; // a milisegundos
  } catch {
    return 0;
  }
}

function tokenVigente(token) {
  return Boolean(token) && vencimientoDelToken(token) > Date.now();
}

function limpiarSesion() {
  borrarToken();
  try {
    localStorage.removeItem(CLAVE_SESION);
  } catch {
    // nada que hacer
  }
}

// Al abrir la app: solo se recupera la sesión si hay token y todavía no vence.
function leerSesion() {
  try {
    const guardada = localStorage.getItem(CLAVE_SESION);
    const token = leerToken();
    if (!guardada || !tokenVigente(token)) {
      limpiarSesion();
      return null;
    }
    return JSON.parse(guardada);
  } catch {
    return null;
  }
}

// Guarda los datos del usuario (NUNCA la contraseña). El backend envía el rol en MAYÚSCULAS
// y el correo como "email"; aquí se adaptan al formato que ya usa el resto del frontend.
function abrirSesion(u) {
  const sesion = {
    id: u.id,
    nombre: u.nombre,
    apellidos: u.apellidos,
    correo: u.email,
    rol: u.rol.toLowerCase(),
  };
  try {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  } catch {
    // sin almacenamiento: la sesión dura mientras no se recargue
  }
  return sesion;
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerSesion);

  // Si el backend responde 401 en cualquier petición, se cierra la sesión automáticamente.
  useEffect(() => {
    configurarNoAutorizado(() => {
      limpiarSesion();
      setUsuario(null);
    });
    return () => configurarNoAutorizado(null);
  }, []);

  // Llama a POST /api/v1/auth/login. Si sale bien, guarda el token y la sesión y devuelve la sesión.
  // Si sale mal, lanza un ErrorApi (el formulario lo captura con try/catch).
  const iniciarSesion = async (correo, clave) => {
    const datos = await api.post("/api/v1/auth/login", { email: correo.trim(), password: clave });
    guardarToken(datos.token);
    const sesion = abrirSesion(datos.usuario);
    setUsuario(sesion);
    return sesion;
  };

  const cerrarSesion = () => {
    limpiarSesion();
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
