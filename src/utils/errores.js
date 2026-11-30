// Convierte un error de la API en un texto para mostrar al usuario.
// Si el backend devolvió errores por campo (400), los junta; si no, usa el mensaje general.
export function textoDeError(error) {
  if (error?.errores) return Object.values(error.errores).join(" ");
  return error?.message || "Ocurrió un error inesperado.";
}
