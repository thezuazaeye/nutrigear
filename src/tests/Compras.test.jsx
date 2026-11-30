import { describe, it, expect, afterEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Routes, Route } from "react-router-dom";
import Carrito from "../pages/Carrito";
import MisCompras from "../pages/MisCompras";
import BoletaDetalle from "../pages/BoletaDetalle";
import AdminOrdenes from "../pages/admin/AdminOrdenes";
import { renderConProveedores, abrirSesionDePrueba, respuestaFalsa } from "./utilsTest";

const cliente = { id: 3, nombre: "Cliente", apellidos: "de Prueba", email: "cliente@nutrigear.cl", direccion: null, rol: "CLIENTE" };
const boleta = {
  id: 7,
  fecha: "2026-11-30T10:15:00",
  total: 65980,
  cliente,
  detalles: [
    { productoId: 1, nombreProducto: "Proteína Whey 1 kg", precioUnitario: 29990, cantidad: 2, subtotal: 59980 },
    { productoId: 6, nombreProducto: "Shaker NutriGear 700 ml", precioUnitario: 6000, cantidad: 1, subtotal: 6000 },
  ],
};

function guardarCarrito() {
  localStorage.setItem("nutrigear_carrito", JSON.stringify([
    { id: 1, nombre: "Proteína Whey 1 kg", precio: 29990, imagen: "whey", stock: 25, cantidad: 2 },
  ]));
}

function AppCompra() {
  return (
    <Routes>
      <Route path="/carrito" element={<Carrito />} />
      <Route path="/mis-compras/:id" element={<BoletaDetalle volverA="/mis-compras" />} />
    </Routes>
  );
}

describe("Flujo de compra (con backend simulado)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sin sesión, el carrito pide iniciar sesión para comprar", () => {
    guardarCarrito();
    renderConProveedores(<AppCompra />, { ruta: "/carrito" });
    expect(screen.getByRole("link", { name: "Inicia sesión para comprar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Confirmar compra" })).not.toBeInTheDocument();
  });

  it("un vendedor no puede comprar", () => {
    abrirSesionDePrueba("vendedor");
    guardarCarrito();
    renderConProveedores(<AppCompra />, { ruta: "/carrito" });
    expect(screen.getByText(/Solo las cuentas de cliente/)).toBeInTheDocument();
  });

  it("el cliente confirma la compra: envía ids y cantidades, vacía el carrito y muestra la boleta", async () => {
    abrirSesionDePrueba("cliente", 3);
    guardarCarrito();
    const fetchFalso = vi.fn((url, op = {}) =>
      op.method === "POST" ? respuestaFalsa(201, boleta) : respuestaFalsa(200, boleta)
    );
    vi.stubGlobal("fetch", fetchFalso);
    renderConProveedores(<AppCompra />, { ruta: "/carrito" });

    await userEvent.click(screen.getByRole("button", { name: "Confirmar compra" }));

    expect(await screen.findByRole("heading", { name: "Boleta #7" })).toBeInTheDocument();
    const [url, op] = fetchFalso.mock.calls[0];
    expect(url).toContain("/api/v1/boletas");
    expect(JSON.parse(op.body)).toEqual({ items: [{ productoId: 1, cantidad: 2 }] }); // sin precios
    expect(JSON.parse(localStorage.getItem("nutrigear_carrito"))).toEqual([]);
  });

  it("muestra el error del backend si no hay stock suficiente", async () => {
    abrirSesionDePrueba("cliente", 3);
    guardarCarrito();
    vi.stubGlobal("fetch", vi.fn(() =>
      respuestaFalsa(409, { estado: 409, mensaje: "Stock insuficiente para 'Proteína Whey 1 kg'" })
    ));
    renderConProveedores(<AppCompra />, { ruta: "/carrito" });

    await userEvent.click(screen.getByRole("button", { name: "Confirmar compra" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Stock insuficiente");
    expect(JSON.parse(localStorage.getItem("nutrigear_carrito"))).toHaveLength(1); // el carrito se conserva
  });
});

describe("Órdenes (con backend simulado)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("Mis compras lista las boletas del cliente", async () => {
    abrirSesionDePrueba("cliente", 3);
    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(200, [boleta])));
    renderConProveedores(<MisCompras />);
    expect(await screen.findByText("#7")).toBeInTheDocument();
    expect(screen.getByText("$65.980")).toBeInTheDocument();
  });

  it("Mis compras avisa cuando todavía no hay compras", async () => {
    abrirSesionDePrueba("cliente", 3);
    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(200, [])));
    renderConProveedores(<MisCompras />);
    expect(await screen.findByText(/Aún no has realizado compras/)).toBeInTheDocument();
  });

  it("el vendedor ve todas las órdenes con el cliente de cada una", async () => {
    abrirSesionDePrueba("vendedor", 2);
    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(200, [boleta])));
    renderConProveedores(<AdminOrdenes />);
    expect(await screen.findByText("cliente@nutrigear.cl")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver detalle" })).toHaveAttribute("href", "/admin/ordenes/7");
  });

  it("el detalle muestra las líneas y el total, y el error si la boleta es de otro cliente", async () => {
    abrirSesionDePrueba("cliente", 3);
    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(200, boleta)));
    const { unmount } = renderConProveedores(
      <Routes><Route path="/mis-compras/:id" element={<BoletaDetalle volverA="/mis-compras" />} /></Routes>,
      { ruta: "/mis-compras/7" }
    );
    expect(await screen.findByText("Shaker NutriGear 700 ml")).toBeInTheDocument();
    expect(screen.getByTestId("total-boleta")).toHaveTextContent("$65.980");
    unmount();

    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(403, { estado: 403, mensaje: "No puedes ver la boleta de otro cliente" })));
    renderConProveedores(
      <Routes><Route path="/mis-compras/:id" element={<BoletaDetalle volverA="/mis-compras" />} /></Routes>,
      { ruta: "/mis-compras/9" }
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("otro cliente");
  });
});
