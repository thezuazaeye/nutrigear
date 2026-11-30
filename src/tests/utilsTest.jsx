// Ayuda para las pruebas: renderiza un componente con Router + contextos.
import { render } from "@testing-library/react";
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

// Simula una respuesta de fetch (lo que devolvería el backend).
export function respuestaFalsa(estado, cuerpo) {
  return Promise.resolve({
    ok: estado >= 200 && estado < 300,
    status: estado,
    json: async () => cuerpo,
  });
}

export const productoDemo = {
  id: 99, nombre: "Proteína de Prueba", precio: 10000, categoria: "Proteínas",
  stock: 5, imagen: "whey", descripcion: "Producto para tests",
};
