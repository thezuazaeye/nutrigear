// Datos y utilidades de presentación de NutriGear.
// Los productos, usuarios y compras YA NO se guardan aquí: viven en el backend (Spring Boot)
// y se piden con los servicios de src/services. Este archivo solo conserva lo que el
// frontend necesita para mostrar la información.
import bcaa from "../assets/bcaa-211.png";
import creatina from "../assets/creatina-mono.png";
import multivit from "../assets/multivit-deportivo.png";
import preentreno from "../assets/preentreno-explosive.png";
import whey from "../assets/proteina-whey.png";
import shaker from "../assets/shaker-nutrigear.png";

// El backend guarda la CLAVE de la imagen (no la ruta), porque la ruta cambia en cada build.
export const IMAGENES = {
  bcaa,
  creatina,
  multivit,
  preentreno,
  whey,
  shaker,
};

export const CATEGORIAS = [
  "Proteínas",
  "Creatina",
  "Aminoácidos",
  "Pre-entreno",
  "Vitaminas",
  "Accesorios",
];

// Roles en minúscula, como los usa el frontend (el backend los envía en MAYÚSCULAS).
export const ROLES = ["admin", "vendedor", "cliente"];

// Devuelve la imagen de la clave indicada; si no existe, usa la de la proteína.
export function getImagen(clave) {
  return IMAGENES[clave] || IMAGENES.whey;
}

export function formatearPrecio(valor) {
  return "$" + Number(valor).toLocaleString("es-CL");
}
