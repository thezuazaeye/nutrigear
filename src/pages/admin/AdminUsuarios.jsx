import { useEffect, useState } from "react";
import { ROLES } from "../../data/productos";
import { useAuth } from "../../context/AuthContext";
import {
  listarUsuariosApi, crearUsuarioApi, actualizarUsuarioApi, eliminarUsuarioApi,
} from "../../services/usuariosApi";
import { textoDeError } from "../../utils/errores";
import { validarNombre, validarCorreo, validarClave } from "../../utils/validaciones";

const vacio = { nombre: "", apellidos: "", correo: "", clave: "", rol: "cliente" };

function AdminUsuarios() {
  const { usuario: sesion } = useAuth();
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [form, setForm] = useState(vacio);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    listarUsuariosApi()
      .then((datos) => {
        if (activo) setLista(datos);
      })
      .catch((e) => {
        if (activo) setError(textoDeError(e));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const refrescar = async () => setLista(await listarUsuariosApi());
  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    // Al editar, la contraseña es opcional: vacía significa "mantener la actual".
    const claveOpcional = editandoId && !form.clave;
    const msg =
      validarNombre(form.nombre) ||
      (form.apellidos.trim() ? "" : "Los apellidos son obligatorios.") ||
      validarCorreo(form.correo) ||
      (claveOpcional ? "" : validarClave(form.clave));
    if (msg) return setError(msg);
    setError("");

    // El backend espera "email" y el rol en MAYÚSCULAS.
    const datos = {
      nombre: form.nombre.trim(),
      apellidos: form.apellidos.trim(),
      email: form.correo.trim(),
      password: form.clave || null,
      rol: form.rol.toUpperCase(),
    };
    try {
      if (editandoId) await actualizarUsuarioApi(editandoId, datos); // PUT
      else await crearUsuarioApi(datos); // POST
      setForm(vacio);
      setEditandoId(null);
      await refrescar();
    } catch (err) {
      setError(textoDeError(err));
    }
  };

  const editar = (u) => {
    setEditandoId(u.id);
    setForm({ nombre: u.nombre, apellidos: u.apellidos, correo: u.email, clave: "", rol: u.rol.toLowerCase() });
  };

  const borrar = async (u) => {
    if (u.id === sesion.id) return setError("No puedes eliminar tu propio usuario.");
    if (!window.confirm(`¿Eliminar a "${u.nombre} ${u.apellidos}"?`)) return;
    try {
      await eliminarUsuarioApi(u.id); // DELETE
      await refrescar();
    } catch (err) {
      setError(textoDeError(err));
    }
  };

  return (
    <main>
      <h1>Usuarios</h1>
      <form onSubmit={guardar} className="caja-demo mb-4" noValidate>
        <h2 className="h5">{editandoId ? "Editar usuario" : "Nuevo usuario"}</h2>
        <div className="row g-2">
          <div className="col-md-6">
            <label htmlFor="nombre" className="form-label">Nombre</label>
            <input id="nombre" name="nombre" className="form-control" value={form.nombre} onChange={cambiar} />
          </div>
          <div className="col-md-6">
            <label htmlFor="apellidos" className="form-label">Apellidos</label>
            <input id="apellidos" name="apellidos" className="form-control" value={form.apellidos} onChange={cambiar} />
          </div>
          <div className="col-md-6">
            <label htmlFor="correo" className="form-label">Correo</label>
            <input id="correo" name="correo" type="email" className="form-control" value={form.correo} onChange={cambiar} />
          </div>
          <div className="col-md-3">
            <label htmlFor="clave" className="form-label">Contraseña</label>
            <input id="clave" name="clave" type="password" className="form-control" value={form.clave} onChange={cambiar} />
            {editandoId && <div className="form-text">Vacía = mantener la actual</div>}
          </div>
          <div className="col-md-3">
            <label htmlFor="rol" className="form-label">Rol</label>
            <select id="rol" name="rol" className="form-select" value={form.rol} onChange={cambiar}>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
        </div>
        {error && <div className="alert alert-danger mt-3 mb-0" role="alert">{error}</div>}
        <div className="mt-3 d-flex gap-2">
          <button type="submit" className="btn btn-nutri">{editandoId ? "Guardar cambios" : "Crear usuario"}</button>
          {editandoId && (
            <button type="button" className="btn btn-outline-secondary" onClick={() => { setEditandoId(null); setForm(vacio); }}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {cargando ? (
        <p className="text-muted" role="status">Cargando usuarios...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr><th>ID</th><th>Nombre</th><th>Correo</th><th>Rol</th><th></th></tr>
            </thead>
            <tbody>
              {lista.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.nombre} {u.apellidos}</td>
                  <td>{u.email}</td>
                  <td><span className="badge text-bg-secondary">{u.rol.toLowerCase()}</span></td>
                  <td className="text-nowrap">
                    <button type="button" className="btn btn-sm btn-outline-primary me-1" onClick={() => editar(u)}>Editar</button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => borrar(u)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default AdminUsuarios;
