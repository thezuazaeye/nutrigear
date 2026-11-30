import { describe, it, expect } from "vitest";
import { validarCorreo, validarClave, validarNombre } from "../utils/validaciones";
import { textoDeError } from "../utils/errores";
import { formatearFecha } from "../utils/formato";
import { ErrorApi } from "../services/api";

describe("Validaciones de formularios", () => {
  it("validarCorreo exige formato y dominio permitido", () => {
    expect(validarCorreo("")).toBe("El correo es obligatorio.");
    expect(validarCorreo("sin-arroba")).toBe("Ingresa un correo válido.");
    expect(validarCorreo("ana@hotmail.com")).toContain("Dominio no permitido");
    expect(validarCorreo("ana@gmail.com")).toBe("");
  });

  it("validarClave exige entre 4 y 10 caracteres", () => {
    expect(validarClave("")).toBe("La contraseña es obligatoria.");
    expect(validarClave("abc")).toContain("entre 4 y 10");
    expect(validarClave("12345678901")).toContain("entre 4 y 10");
    expect(validarClave("clave1")).toBe("");
  });

  it("validarNombre exige al menos 3 caracteres", () => {
    expect(validarNombre("  ")).toBe("El nombre es obligatorio.");
    expect(validarNombre("Al")).toContain("al menos 3");
    expect(validarNombre("Ana")).toBe("");
  });
});

describe("Mensajes de error de la API", () => {
  it("junta los errores por campo cuando el backend los envía (400)", () => {
    const error = new ErrorApi(400, "Datos inválidos", { email: "Correo inválido", password: "Muy corta" });
    expect(textoDeError(error)).toBe("Correo inválido Muy corta");
  });

  it("usa el mensaje general si no hay errores por campo", () => {
    expect(textoDeError(new ErrorApi(409, "El correo ya está registrado"))).toBe("El correo ya está registrado");
  });
});

describe("Formato de fechas", () => {
  it("devuelve texto vacío si no hay fecha", () => {
    expect(formatearFecha(null)).toBe("");
  });

  it("convierte una fecha ISO en texto legible", () => {
    expect(formatearFecha("2026-11-30T10:15:00")).toMatch(/30/);
  });
});
