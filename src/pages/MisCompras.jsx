import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container } from "react-bootstrap";
import { formatearPrecio } from "../data/productos";
import { misComprasApi } from "../services/boletasApi";
import { formatearFecha } from "../utils/formato";
import { textoDeError } from "../utils/errores";

// Historial de compras del cliente que inició sesión.
function MisCompras() {
  const [boletas, setBoletas] = useState(null); // null = cargando
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    misComprasApi()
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
    <Container as="main" className="py-4">
      <h1 className="mb-3">Mis compras</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {boletas === null ? (
        <p className="text-muted" role="status">Cargando tus compras...</p>
      ) : boletas.length === 0 && !error ? (
        <p className="text-muted">Aún no has realizado compras. <Link to="/productos">Ver productos</Link></p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr><th>N° boleta</th><th>Fecha</th><th>Total</th><th></th></tr>
            </thead>
            <tbody>
              {boletas.map((b) => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td>{formatearFecha(b.fecha)}</td>
                  <td>{formatearPrecio(b.total)}</td>
                  <td><Link to={`/mis-compras/${b.id}`}>Ver detalle</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  );
}

export default MisCompras;
