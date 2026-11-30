import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import App from "../App";
import { renderConProveedores, tokenDePrueba } from "./utilsTest";

// Simula una sesión abierta: ahora hace falta el usuario Y un token vigente.
function sesion(rol) {
  localStorage.setItem("nutrigear_token", tokenDePrueba());
  localStorage.setItem("nutrigear_sesion", JSON.stringify({ id: 1, nombre: "Test", apellidos: "User", correo: "t@nutrigear.cl", rol }));
}

describe("Rutas protegidas", () => {
  // 13. RENDERIZADO condicional según sesión
  it("sin sesión, /admin redirige al login", () => {
    renderConProveedores(<App />, { ruta: "/admin" });
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  // 14. RENDERIZADO condicional según rol
  it("el admin ve el enlace 'Panel admin' y entra al panel", () => {
    sesion("admin");
    renderConProveedores(<App />, { ruta: "/admin" });
    expect(screen.getAllByText("Panel admin").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "Panel de administración" })).toBeInTheDocument();
  });

  // 15. SEGURIDAD: una sesión guardada con token vencido o ausente se descarta
  it("sin token vigente, la sesión guardada no sirve y /admin redirige al login", () => {
    localStorage.setItem("nutrigear_sesion", JSON.stringify({ id: 1, nombre: "Falso", apellidos: "Admin", correo: "x@nutrigear.cl", rol: "admin" }));
    renderConProveedores(<App />, { ruta: "/admin" });
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });
});
