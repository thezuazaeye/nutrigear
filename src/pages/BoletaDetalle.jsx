import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { formatearPrecio } from "../data/productos";
import { obtenerBoletaApi } from "../services/boletasApi";
import { formatearFecha } from "../utils/formato";
import { textoDeError } from "../utils/errores";

// Detalle de una boleta. Se usa en dos lugares: la tienda (/mis-compras/:id) y el panel (/admin/ordenes/:id).
// "volverA" = a dónde lleva el enlace de regreso; "enPanel" = dentro del panel admin (sin contenedor propio).
function BoletaDetalle({ volverA, enPanel = false }) {
  const { id } = useParams();
  const [resultado, setResultado] = useState({ id: null, boleta: null, error: "" });
  const cargando = resultado.id !== id;

  useEffect(() => {
    let activo = true;
    obtenerBoletaApi(id)
      .then((boleta) => {
        if (activo) setResultado({ id, boleta, error: "" });
      })
      .catch((e) => {
        if (activo) setResultado({ id, boleta: null, error: textoDeError(e) });
      });
    return () => {
      activo = false;
    };
  }, [id]);

  const clase = enPanel ? "" : "container py-4";
  const { boleta, error } = resultado;

  return (
    <main className={clase}>
      <Link to={volverA}>← Volver</Link>
      {cargando ? (
        <p className="text-muted mt-3" role="status">Cargando boleta...</p>
      ) : !boleta ? (
        <div className="alert alert-danger mt-3" role="alert">{error}</div>
      ) : (
        <>
          <h1 className="mt-3">Boleta #{boleta.id}</h1>
          <p className="text-muted mb-1">Fecha: {formatearFecha(boleta.fecha)}</p>
          <p className="text-muted">Cliente: {boleta.cliente.nombre} {boleta.cliente.apellidos} ({boleta.cliente.email})</p>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {boleta.detalles.map((d) => (
                  <tr key={d.productoId}>
                    <td>{d.nombreProducto}</td>
                    <td>{formatearPrecio(d.precioUnitario)}</td>
                    <td>{d.cantidad}</td>
                    <td>{formatearPrecio(d.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fs-4 text-end">Total: <strong data-testid="total-boleta">{formatearPrecio(boleta.total)}</strong></p>
        </>
      )}
    </main>
  );
}

export default BoletaDetalle;
