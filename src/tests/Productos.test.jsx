import { describe, it, expect, afterEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Productos from "../pages/Productos";
import { useCarrito } from "../context/CarritoContext";
import { renderConProveedores, simularApiProductos } from "./utilsTest";

// Componente mínimo que lee el contador del contexto del carrito.
function Contador() {
  return <span data-testid="contador">{useCarrito().cantidadTotal}</span>;
}

describe("Página Productos (con backend simulado)", () => {
  afterEach(() => vi.unstubAllGlobals());

  // 5. CARGA ASÍNCRONA + ESTADO + EVENTOS
  it("carga los productos del backend y filtra al escribir en el buscador", async () => {
    simularApiProductos();
    renderConProveedores(<Productos />);
    expect(screen.getByRole("status")).toHaveTextContent("Cargando productos...");
    expect(await screen.findByText("Proteína Whey 1 kg", { selector: "a" })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Buscar producto"), "creatina");
    expect(screen.getByText("Creatina Monohidrato 300 g", { selector: "a" })).toBeInTheDocument();
    expect(screen.queryByText("Proteína Whey 1 kg", { selector: "a" })).not.toBeInTheDocument();
  });

  // 6. PARÁMETROS DE URL: la categoría viaja al backend
  it("pide al backend solo la categoría indicada en la URL (?categoria=)", async () => {
    const fetchFalso = simularApiProductos();
    renderConProveedores(<Productos />, { ruta: "/productos?categoria=Accesorios" });
    expect(await screen.findByText("Shaker NutriGear 700 ml", { selector: "a" })).toBeInTheDocument();
    expect(screen.queryByText("Proteína Whey 1 kg", { selector: "a" })).not.toBeInTheDocument();
    expect(fetchFalso.mock.calls[0][0]).toContain("categoria=Accesorios");
  });

  // 7. ESTADO compartido (contexto)
  it("al agregar un producto sube el contador del carrito", async () => {
    simularApiProductos();
    renderConProveedores(<><Contador /><Productos /></>);
    expect(screen.getByTestId("contador")).toHaveTextContent("0");
    const botones = await screen.findAllByRole("button", { name: "Agregar al carrito" });
    await userEvent.click(botones[0]);
    expect(screen.getByTestId("contador")).toHaveTextContent("1");
  });

  // 8. MANEJO DE ERRORES: backend apagado
  it("muestra un mensaje de error si no se puede conectar con el backend", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("Failed to fetch"))));
    renderConProveedores(<Productos />);
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo conectar con el servidor");
  });
});
