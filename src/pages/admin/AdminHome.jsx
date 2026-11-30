import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { listarProductosApi } from "../../services/productosApi";
import { listarUsuariosApi } from "../../services/usuariosApi";
import { listarBoletasApi } from "../../services/boletasApi";

function AdminHome() {
  const { usuario } = useAuth();
  const esAdmin = usuario.rol === "admin";
  // null = todavía cargando
  const [productos, setProductos] = useState(null);
  const [usuarios, setUsuarios] = useState(null);
  const [boletas, setBoletas] = useState(null);

  useEffect(() => {
    let activo = true;
    listarProductosApi()
      .then((datos) => {
        if (activo) setProductos(datos);
      })
      .catch(() => {});
    listarBoletasApi()
      .then((datos) => {
        if (activo) setBoletas(datos);
      })
      .catch(() => {});
    // Solo el admin puede pedir la lista de usuarios (al vendedor el backend le respondería 403)
    if (esAdmin) {
      listarUsuariosApi()
        .then((datos) => {
          if (activo) setUsuarios(datos);
        })
        .catch(() => {});
    }
    return () => {
      activo = false;
    };
  }, [esAdmin]);

  const sinStock = productos ? productos.filter((p) => p.stock <= 0).length : 0;

  return (
    <main>
      <h1>Panel de administración</h1>
      <p className="text-muted">Bienvenido/a, {usuario.nombre}.</p>
      <div className="row g-3">
        <div className="col-sm-6 col-xl-4">
          <div className="tarjeta-admin">
            <p className="display-6 mb-0">{productos ? productos.length : "…"}</p>
            <p className="mb-2">Productos ({sinStock} sin stock)</p>
            <Link to="/admin/productos">{esAdmin ? "Gestionar productos" : "Ver productos"}</Link>
          </div>
        </div>
        <div className="col-sm-6 col-xl-4">
          <div className="tarjeta-admin">
            <p className="display-6 mb-0">{boletas ? boletas.length : "…"}</p>
            <p className="mb-2">Órdenes</p>
            <Link to="/admin/ordenes">Ver órdenes</Link>
          </div>
        </div>
        {esAdmin && (
          <div className="col-sm-6 col-xl-4">
            <div className="tarjeta-admin">
              <p className="display-6 mb-0">{usuarios ? usuarios.length : "…"}</p>
              <p className="mb-2">Usuarios</p>
              <Link to="/admin/usuarios">Gestionar usuarios</Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default AdminHome;
