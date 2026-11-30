import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatearPrecio } from "../../data/productos";
import { listarBoletasApi } from "../../services/boletasApi";
import { formatearFecha } from "../../utils/formato";
import { textoDeError } from "../../utils/errores";

// Listado de todas las órdenes (boletas). Lo ven el admin y el vendedor, solo para consultar.
function AdminOrdenes() {
  const [boletas, setBoletas] = useState(null); // null = cargando
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    listarBoletasApi()
      .then((datos) => {
        if (activo) setBoletas(datos);
      })
      .catch((e) => {
        if (activo) {
          setError(textoDeError(e));
          setBoletas([]);
        }
      });
    return () => {
      activo = false;
    };
  }, []);

  return (
    <main>
      <h1>Órdenes</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {boletas === null ? (
        <p className="text-muted" role="status">Cargando órdenes...</p>
      ) : boletas.length === 0 && !error ? (
        <p className="text-muted">Todavía no hay órdenes registradas.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Total</th><th></th></tr>
            </thead>
            <tbody>
              {boletas.map((b) => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td>{formatearFecha(b.fecha)}</td>
                  <td>{b.cliente.nombre} {b.cliente.apellidos}<br /><span className="small text-muted">{b.cliente.email}</span></td>
                  <td>{formatearPrecio(b.total)}</td>
                  <td><Link to={`/admin/ordenes/${b.id}`}>Ver detalle</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default AdminOrdenes;
