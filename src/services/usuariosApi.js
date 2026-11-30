// Funciones que hablan con el backend sobre usuarios. Todas requieren token con rol ADMIN.
import { api } from "./api";

export function listarUsuariosApi() {
  return api.get("/api/v1/usuarios");
}

export function crearUsuarioApi(datos) {
  return api.post("/api/v1/usuarios", datos);
}

export function actualizarUsuarioApi(id, datos) {
  return api.put(`/api/v1/usuarios/${id}`, datos);
}

export function eliminarUsuarioApi(id) {
  return api.delete(`/api/v1/usuarios/${id}`);
}
