// Convierte la fecha ISO que envía el backend (2026-11-30T10:15:00) a formato chileno legible.
export function formatearFecha(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
}
