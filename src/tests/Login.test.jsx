import { describe, it, expect, vi, afterEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import { renderConProveedores, respuestaFalsa, tokenDePrueba } from "./utilsTest";

function AppDePrueba() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<h1>Zona admin</h1>} />
      <Route path="/" element={<h1>Inicio tienda</h1>} />
    </Routes>
  );
}

async function ingresar(correo, clave) {
  await userEvent.type(screen.getByLabelText("Correo"), correo);
  await userEvent.type(screen.getByLabelText("Contraseña"), clave);
  await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
}

const usuarioAdmin = { id: 1, nombre: "Administrador", apellidos: "NutriGear", email: "admin@nutrigear.cl", direccion: null, rol: "ADMIN" };

describe("Login (conectado al backend con fetch simulado)", () => {
  afterEach(() => vi.unstubAllGlobals());

  // 9. EVENTOS: validación (no llega a llamar al backend)
  it("muestra errores de validación con campos vacíos", async () => {
    renderConProveedores(<AppDePrueba />, { ruta: "/login" });
    await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(screen.getByText("El correo es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("La contraseña es obligatoria.")).toBeInTheDocument();
  });

  // 10. ESTADO: el backend responde 401
  it("muestra error si el backend responde credenciales inválidas", async () => {
    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(401, { estado: 401, mensaje: "Credenciales inválidas" })));
    renderConProveedores(<AppDePrueba />, { ruta: "/login" });
    await ingresar("admin@nutrigear.cl", "mala1");
    expect(await screen.findByRole("alert")).toHaveTextContent("Correo o contraseña incorrectos.");
  });

  // 11. NAVEGACIÓN por rol + guardado del token
  it("guarda el token y redirige al panel admin cuando el usuario es admin", async () => {
    const token = tokenDePrueba();
    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(200, { token, tipo: "Bearer", usuario: usuarioAdmin })));
    renderConProveedores(<AppDePrueba />, { ruta: "/login" });
    await ingresar("admin@nutrigear.cl", "admin123");
    expect(await screen.findByText("Zona admin")).toBeInTheDocument();
    expect(localStorage.getItem("nutrigear_token")).toBe(token);
    expect(JSON.parse(localStorage.getItem("nutrigear_sesion")).rol).toBe("admin");
  });

  // 12. ERROR DE RED: backend apagado
  it("avisa si no se puede conectar con el servidor", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("Failed to fetch"))));
    renderConProveedores(<AppDePrueba />, { ruta: "/login" });
    await ingresar("admin@nutrigear.cl", "admin123");
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo conectar con el servidor");
  });
});
