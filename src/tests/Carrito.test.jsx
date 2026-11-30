import { describe, it, expect, afterEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Carrito from "../pages/Carrito";
import Productos from "../pages/Productos";
import { renderConProveedores, simularApiProductos } from "./utilsTest";

describe("Carrito", () => {
  afterEach(() => vi.unstubAllGlobals());

  // 9. ESTADO + EVENTOS
  it("calcula el total y queda vacío al eliminar el producto", async () => {
    simularApiProductos();
    renderConProveedores(<><Productos /><Carrito /></>);
    const botones = await screen.findAllByRole("button", { name: "Agregar al carrito" });
    await userEvent.click(botones[0]);
    await userEvent.click(botones[0]);
    expect(screen.getByTestId("total-carrito")).toHaveTextContent("$59.980"); // 2 x $29.990

    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(screen.getByText("Tu carrito está vacío")).toBeInTheDocument();
  });
});
