import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container } from "react-bootstrap";
import { useCarrito } from "../context/CarritoContext";
import { useAuth } from "../context/AuthContext";
import { getImagen, formatearPrecio } from "../data/productos";
import { comprarApi } from "../services/boletasApi";
import { textoDeError } from "../utils/errores";

function Carrito() {
  const { items, cambiarCantidad, quitar, vaciar, total } = useCarrito();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [comprando, setComprando] = useState(false);
  const [error, setError] = useState("");

  // Envía el carrito al backend. Solo viajan ids y cantidades: el precio y el total los calcula el servidor.
  const confirmarCompra = async () => {
    setError("");
    setComprando(true);
    try {
      const boleta = await comprarApi(items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })));
      vaciar();
      navigate(`/mis-compras/${boleta.id}`); // muestra la boleta recién generada
    } catch (e) {
      // Por ejemplo: "Stock insuficiente para 'Shaker...'" (409)
      setError(textoDeError(e));
    } finally {
      setComprando(false);
    }
  };

  if (items.length === 0) {
    return (
      <Container as="main" className="py-5 text-center">
        <h1>Tu carrito está vacío</h1>
        <p className="text-muted">Agrega productos desde el catálogo.</p>
        <Link to="/productos" className="btn btn-nutri">Ir a productos</Link>
      </Container>
    );
  }

  return (
    <Container as="main" className="py-4">
      <h1 className="mb-3">Carrito</h1>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th style={{ width: 160 }}>Cantidad</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>
                  <img src={getImagen(i.imagen)} alt="" className="carrito-img me-2" />
                  {i.nombre}
                </td>
                <td>{formatearPrecio(i.precio)}</td>
                <td>
                  <div className="input-group input-group-sm">
                    <button type="button" className="btn btn-outline-secondary" aria-label={`Quitar una unidad de ${i.nombre}`} onClick={() => cambiarCantidad(i.id, i.cantidad - 1)}>−</button>
                    <span className="form-control text-center">{i.cantidad}</span>
                    <button type="button" className="btn btn-outline-secondary" aria-label={`Agregar una unidad de ${i.nombre}`} onClick={() => cambiarCantidad(i.id, i.cantidad + 1)}>+</button>
                  </div>
                </td>
                <td>{formatearPrecio(i.precio * i.cantidad)}</td>
                <td>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => quitar(i.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <button type="button" className="btn btn-outline-secondary" onClick={vaciar}>Vaciar carrito</button>
        <p className="fs-4 mb-0">Total: <strong data-testid="total-carrito">{formatearPrecio(total)}</strong></p>
      </div>

      <div className="mt-3 text-end">
        {!usuario ? (
          <Link to="/login" className="btn btn-nutri">Inicia sesión para comprar</Link>
        ) : usuario.rol !== "cliente" ? (
          <p className="text-muted mb-0">Solo las cuentas de cliente pueden realizar compras.</p>
        ) : (
          <button type="button" className="btn btn-nutri btn-lg" disabled={comprando} onClick={confirmarCompra}>
            {comprando ? "Procesando..." : "Confirmar compra"}
          </button>
        )}
      </div>
    </Container>
  );
}

export default Carrito;
