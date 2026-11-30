import { describe, it, expect, vi, afterEach } from "vitest";
import { api, configurarNoAutorizado, ErrorApi, guardarToken } from "../services/api";
import { respuestaFalsa } from "./utilsTest";

describe("api.js (cliente fetch)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    configurarNoAutorizado(null);
  });

  it("envía el token en el header Authorization cuando existe", async () => {
    const fetchFalso = vi.fn(() => respuestaFalsa(200, []));
    vi.stubGlobal("fetch", fetchFalso);
    guardarToken("abc.def.ghi");

    await api.get("/api/v1/usuarios");

    const opciones = fetchFalso.mock.calls[0][1];
    expect(opciones.headers.Authorization).toBe("Bearer abc.def.ghi");
  });

  it("no envía Authorization si no hay token", async () => {
    const fetchFalso = vi.fn(() => respuestaFalsa(200, []));
    vi.stubGlobal("fetch", fetchFalso);

    await api.get("/api/v1/productos");

    expect(fetchFalso.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("ante un 401 con token guardado, avisa para cerrar la sesión", async () => {
    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(401, { estado: 401, mensaje: "Debes iniciar sesión" })));
    guardarToken("abc.def.ghi");
    const alNoAutorizado = vi.fn();
    configurarNoAutorizado(alNoAutorizado);

    await expect(api.get("/api/v1/usuarios")).rejects.toBeInstanceOf(ErrorApi);
    expect(alNoAutorizado).toHaveBeenCalledTimes(1);
  });

  it("devuelve null en una respuesta 204 (sin contenido)", async () => {
    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(204, null)));
    expect(await api.delete("/api/v1/usuarios/5")).toBeNull();
  });

  it("lanza ErrorApi con el mensaje del backend en un 409", async () => {
    vi.stubGlobal("fetch", vi.fn(() => respuestaFalsa(409, { estado: 409, mensaje: "El correo ya está registrado" })));
    await expect(api.post("/api/v1/auth/registro", {})).rejects.toMatchObject({
      estado: 409,
      message: "El correo ya está registrado",
    });
  });
});
