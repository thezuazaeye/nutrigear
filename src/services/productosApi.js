// Funciones que hablan con el backend sobre productos (cada una usa el cliente fetch de api.js).
// El backend devuelve cada producto con los mismos campos que usa el frontend:
// id, nombre, descripcion, precio, categoria, stock, imagen.
import { api } from "./api";

// GET /api/v1/productos            -> todos
// GET /api/v1/productos?categoria=X -> solo los de esa categoría
export function listarProductosApi(categoria = "") {
  const consulta = categoria ? `?categoria=${encodeURIComponent(categoria)}` : "";
  return api.get(`/api/v1/productos${consulta}`);
}

// GET /api/v1/productos/{id}
export function obtenerProductoApi(id) {
  return api.get(`/api/v1/productos/${id}`);
}

// Las tres siguientes requieren token con rol ADMIN (el backend responde 403 a otros roles).
export function crearProductoApi(datos) {
  return api.post("/api/v1/productos", datos);
}

export function actualizarProductoApi(id, datos) {
  return api.put(`/api/v1/productos/${id}`, datos);
}

export function eliminarProductoApi(id) {
  return api.delete(`/api/v1/productos/${id}`);
}
