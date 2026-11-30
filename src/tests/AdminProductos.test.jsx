import { describe, it, expect, afterEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminProductos from "../pages/admin/AdminProductos";
import { renderConProveedores, abrirSesionDePrueba, simularCrud, productosDePrueba } from "./utilsTest";

describe("Mantenedor de productos (admin, conectado a la API simulada)", () => {
  afterEach(() => vi.unstubAllGlobals());

  // 10. EVENTOS + ESTADO + API: el CRUD conectado al componente React
  it("el admin crea un producto: lo envía por POST y aparece en la tabla", async () => {
    abrirSesionDePrueba("admin");
    const fetchFalso = simularCrud("/api/v1/productos", productosDePrueba);
    renderConProveedores(<AdminProductos />);
    await screen.findByText("Proteína Whey 1 kg");

    await userEvent.type(screen.getByLabelText("Nombre"), "Barra proteica");
    await userEvent.type(screen.getByLabelText("Precio"), "1990");
    await userEvent.type(screen.getByLabelText("Stock"), "20");
    await userEvent.click(screen.getByRole("button", { name: "Crear producto" }));

    expect(await screen.findByText("Barra proteica")).toBeInTheDocument();
    const llamadaPost = fetchFalso.mock.calls.find(([, op]) => op?.method === "POST");
    expect(JSON.parse(llamadaPost[1].body)).toMatchObject({ nombre: "Barra proteica", precio: 1990, stock: 20 });
  });

  it("el admin elimina un producto con DELETE", async () => {
    abrirSesionDePrueba("admin");
    vi.spyOn(window, "confirm").mockReturnValue(true);
    simularCrud("/api/v1/productos", productosDePrueba);
    renderConProveedores(<AdminProductos />);
    await screen.findByText("Proteína Whey 1 kg");

    await userEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[0]);

    expect(screen.queryByText("Proteína Whey 1 kg")).not.toBeInTheDocument();
  });

  // 11. ROLES: el vendedor solo consulta
  it("el vendedor ve la lista en solo lectura, sin formulario ni botones de edición", async () => {
    abrirSesionDePrueba("vendedor");
    simularCrud("/api/v1/productos", productosDePrueba);
    renderConProveedores(<AdminProductos />);

    expect(await screen.findByText("Proteína Whey 1 kg")).toBeInTheDocument();
    expect(screen.getByText(/solo lectura/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Crear producto" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Eliminar" })).not.toBeInTheDocument();
  });
});
