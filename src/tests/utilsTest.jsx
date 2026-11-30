// Ayuda para las pruebas: renderiza un componente con Router + contextos.
import { render } from "@testing-library/react";
import { vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { CarritoProvider } from "../context/CarritoContext";

export function renderConProveedores(ui, { ruta = "/" } = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <AuthProvider>
        <CarritoProvider>{ui}</CarritoProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

// JWT falso (sin firma real) que vence en 1 hora: sirve para simular una sesión activa.
export function tokenDePrueba() {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }));
  return `cabecera.${payload}.firma`;
}

// Deja guardada una sesión abierta (token vigente + usuario) con el rol indicado.
export function abrirSesionDePrueba(rol, id = 1) {
  localStorage.setItem("nutrigear_token", tokenDePrueba());
  localStorage.setItem(
    "nutrigear_sesion",
    JSON.stringify({ id, nombre: "Test", apellidos: "User", correo: "t@nutrigear.cl", rol })
  );
}

// Simula una respuesta de fetch (lo que devolvería el backend).
export function respuestaFalsa(estado, cuerpo) {
  return Promise.resolve({
    ok: estado >= 200 && estado < 300,
    status: estado,
    json: async () => cuerpo,
  });
}

// Productos de prueba (los mismos que el backend carga al iniciar).
export const productosDePrueba = [
  { id: 1, nombre: "Proteína Whey 1 kg", precio: 29990, categoria: "Proteínas", stock: 25, imagen: "whey", descripcion: "Proteína de suero." },
  { id: 2, nombre: "Creatina Monohidrato 300 g", precio: 17990, categoria: "Creatina", stock: 40, imagen: "creatina", descripcion: "Creatina micronizada." },
  { id: 6, nombre: "Shaker NutriGear 700 ml", precio: 6990, categoria: "Accesorios", stock: 0, imagen: "shaker", descripcion: "Shaker con mezclador." },
];

// Reemplaza fetch por un backend falso que responde GET /productos, /productos?categoria= y /productos/{id}.
// Hay que deshacerlo con vi.unstubAllGlobals() al terminar cada prueba.
export function simularApiProductos() {
  const falso = vi.fn((url) => {
    const direccion = new URL(url);
    const ruta = direccion.pathname;
    if (ruta === "/api/v1/productos") {
      const categoria = direccion.searchParams.get("categoria");
      const lista = categoria ? productosDePrueba.filter((p) => p.categoria === categoria) : productosDePrueba;
      return respuestaFalsa(200, lista);
    }
    const id = Number(ruta.split("/").pop());
    const producto = productosDePrueba.find((p) => p.id === id);
    return producto
      ? respuestaFalsa(200, producto)
      : respuestaFalsa(404, { estado: 404, mensaje: `Producto con id ${id} no encontrado` });
  });
  vi.stubGlobal("fetch", falso);
  return falso;
}

// Backend falso con "memoria" para un recurso (productos o usuarios): GET lista, POST agrega, DELETE quita.
// Sirve para probar un CRUD completo sin servidor real.
export function simularCrud(rutaBase, inicial) {
  let datos = [...inicial];
  const falso = vi.fn((url, opciones = {}) => {
    const metodo = opciones.method || "GET";
    const ruta = new URL(url).pathname;
    if (metodo === "GET" && ruta === rutaBase) return respuestaFalsa(200, datos);
    if (metodo === "POST" && ruta === rutaBase) {
      const nuevo = { id: 100 + datos.length, ...JSON.parse(opciones.body) };
      datos = [...datos, nuevo];
      return respuestaFalsa(201, nuevo);
    }
    if (metodo === "DELETE") {
      const id = Number(ruta.split("/").pop());
      datos = datos.filter((d) => d.id !== id);
      return respuestaFalsa(204, null);
    }
    return respuestaFalsa(404, { estado: 404, mensaje: "No encontrado" });
  });
  vi.stubGlobal("fetch", falso);
  return falso;
}

export const productoDemo = {
  id: 99, nombre: "Proteína de Prueba", precio: 10000, categoria: "Proteínas",
  stock: 5, imagen: "whey", descripcion: "Producto para tests",
};
