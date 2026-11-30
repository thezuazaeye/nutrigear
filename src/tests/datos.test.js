import { describe, it, expect } from "vitest";
import { getImagen, formatearPrecio, IMAGENES, CATEGORIAS, ROLES } from "../data/productos";

describe("Utilidades de presentación (src/data/productos.js)", () => {
  it("formatea los precios en pesos chilenos con separador de miles", () => {
    expect(formatearPrecio(29990)).toBe("$29.990");
    expect(formatearPrecio("6990")).toBe("$6.990");
  });

  it("devuelve la imagen de la clave indicada", () => {
    expect(getImagen("creatina")).toBe(IMAGENES.creatina);
  });

  it("usa la imagen de la proteína si la clave no existe", () => {
    expect(getImagen("clave-inexistente")).toBe(IMAGENES.whey);
    expect(getImagen(undefined)).toBe(IMAGENES.whey);
  });

  it("define las 6 categorías y los 3 roles del sistema", () => {
    expect(CATEGORIAS).toHaveLength(6);
    expect(ROLES).toEqual(["admin", "vendedor", "cliente"]);
  });
});
