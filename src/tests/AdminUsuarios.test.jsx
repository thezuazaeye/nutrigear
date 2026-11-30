import { describe, it, expect, afterEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminUsuarios from "../pages/admin/AdminUsuarios";
import { renderConProveedores, abrirSesionDePrueba, simularCrud } from "./utilsTest";

const usuariosDePrueba = [
  { id: 1, nombre: "Administrador", apellidos: "NutriGear", email: "admin@nutrigear.cl", direccion: null, rol: "ADMIN" },
  { id: 2, nombre: "Cliente", apellidos: "de Prueba", email: "cliente@nutrigear.cl", direccion: null, rol: "CLIENTE" },
];

describe("Mantenedor de usuarios (admin, conectado a la API simulada)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lista los usuarios que entrega el backend", async () => {
    abrirSesionDePrueba("admin", 1);
    simularCrud("/api/v1/usuarios", usuariosDePrueba);
    renderConProveedores(<AdminUsuarios />);

    expect(await screen.findByText("cliente@nutrigear.cl")).toBeInTheDocument();
    expect(screen.getByText("admin@nutrigear.cl")).toBeInTheDocument();
  });

  it("crea un usuario enviando el rol en mayúsculas y el correo como 'email'", async () => {
    abrirSesionDePrueba("admin", 1);
    const fetchFalso = simularCrud("/api/v1/usuarios", usuariosDePrueba);
    renderConProveedores(<AdminUsuarios />);
    await screen.findByText("cliente@nutrigear.cl");

    await userEvent.type(screen.getByLabelText("Nombre"), "Ana");
    await userEvent.type(screen.getByLabelText("Apellidos"), "Pérez");
    await userEvent.type(screen.getByLabelText("Correo"), "ana@nutrigear.cl");
    await userEvent.type(screen.getByLabelText("Contraseña"), "clave1");
    await userEvent.selectOptions(screen.getByLabelText("Rol"), "vendedor");
    await userEvent.click(screen.getByRole("button", { name: "Crear usuario" }));

    expect(await screen.findByText("ana@nutrigear.cl")).toBeInTheDocument();
    const llamadaPost = fetchFalso.mock.calls.find(([, op]) => op?.method === "POST");
    expect(JSON.parse(llamadaPost[1].body)).toMatchObject({ email: "ana@nutrigear.cl", rol: "VENDEDOR", password: "clave1" });
  });

  it("no deja eliminar la propia cuenta del admin", async () => {
    abrirSesionDePrueba("admin", 1);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const fetchFalso = simularCrud("/api/v1/usuarios", usuariosDePrueba);
    renderConProveedores(<AdminUsuarios />);
    await screen.findByText("cliente@nutrigear.cl");

    await userEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[0]); // la fila del admin (id 1)

    expect(screen.getByRole("alert")).toHaveTextContent("No puedes eliminar tu propio usuario.");
    expect(fetchFalso.mock.calls.some(([, op]) => op?.method === "DELETE")).toBe(false);
  });
});
