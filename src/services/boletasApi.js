// Funciones que hablan con el backend sobre compras (boletas).
import { api } from "./api";

// POST /api/v1/boletas (rol CLIENTE). "items" = [{ productoId, cantidad }].
// El backend calcula los precios y el total, valida el stock y descuenta las unidades.
export function comprarApi(items) {
  return api.post("/api/v1/boletas", { items });
}

// GET /api/v1/boletas/mis-compras (rol CLIENTE)
export function misComprasApi() {
  return api.get("/api/v1/boletas/mis-compras");
}

// GET /api/v1/boletas (roles ADMIN y VENDEDOR)
export function listarBoletasApi() {
  return api.get("/api/v1/boletas");
}

// GET /api/v1/boletas/{id} (un cliente solo puede ver las suyas)
export function obtenerBoletaApi(id) {
  return api.get(`/api/v1/boletas/${id}`);
}
