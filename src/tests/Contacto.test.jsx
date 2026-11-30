import { describe, it, expect, afterEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Contacto from "../pages/Contacto";
import { renderConProveedores, respuestaFalsa } from "./utilsTest";

async function llenarFormulario() {
  await userEvent.type(screen.getByLabelText("Nombre"), "Marta Díaz");
  await userEvent.type(screen.getByLabelText("Correo"), "marta@gmail.com");
  await userEvent.type(screen.getByLabelText("Comentario"), "Quisiera saber el stock de la creatina.");
}

describe("Contacto (con backend simulado)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("no llama al backend si el formulario tiene errores", async () => {
    const fetchFalso = vi.fn();
    vi.stubGlobal("fetch", fetchFalso);
    renderConProveedores(<Contacto />);
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("envía el mensaje al backend y muestra la confirmación", async () => {
    const fetchFalso = vi.fn(() => respuestaFalsa(201, { id: 1 }));
    vi.stubGlobal("fetch", fetchFalso);
    renderConProveedores(<Contacto />);
    await llenarFormulario();
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByText("¡Gracias! Recibimos tu mensaje.")).toBeInTheDocument();
    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toContain("/api/v1/contacto");
    expect(JSON.parse(opciones.body)).toEqual({
      nombre: "Marta Díaz",
      email: "marta@gmail.com",
      comentario: "Quisiera saber el stock de la creatina.",
    });
  });

  it("muestra un error si el backend no responde", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("Failed to fetch"))));
    renderConProveedores(<Contacto />);
    await llenarFormulario();
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo conectar con el servidor");
  });
});
