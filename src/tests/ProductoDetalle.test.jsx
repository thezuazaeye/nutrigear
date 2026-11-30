import { describe, it, expect, afterEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import { Routes, Route } from "react-router-dom";
import ProductoDetalle from "../pages/ProductoDetalle";
import { renderConProveedores, simularApiProductos } from "./utilsTest";

function AppDePrueba() {
  return (
    <Routes>
      <Route path="/productos/:id" element={<ProductoDetalle />} />
    </Routes>
  );
}

describe("ProductoDetalle (con backend simulado)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("muestra el producto que responde el backend", async () => {
    simularApiProductos();
    renderConProveedores(<AppDePrueba />, { ruta: "/productos/1" });
    expect(await screen.findByRole("heading", { name: "Proteína Whey 1 kg" })).toBeInTheDocument();
    expect(screen.getByText("$29.990")).toBeInTheDocument();
  });

  it("muestra 'Producto no encontrado' cuando el backend responde 404", async () => {
    simularApiProductos();
    renderConProveedores(<AppDePrueba />, { ruta: "/productos/999" });
    expect(await screen.findByRole("heading", { name: "Producto no encontrado" })).toBeInTheDocument();
  });
});
