import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { validarNombre, validarCorreo, validarClave } from "../utils/validaciones";

function Registro() {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: "", apellidos: "", correo: "", clave: "", repetir: "" });
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [cargando, setCargando] = useState(false);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    const nuevos = {
      nombre: validarNombre(form.nombre),
      apellidos: form.apellidos.trim() ? "" : "Los apellidos son obligatorios.",
      correo: validarCorreo(form.correo),
      clave: validarClave(form.clave),
      repetir: form.clave !== form.repetir ? "Las contraseñas no coinciden." : "",
    };
    setErrores(nuevos);
    setErrorGeneral("");
    if (Object.values(nuevos).some(Boolean)) return;

    setCargando(true);
    try {
      // 1) Crea la cuenta (el backend siempre le asigna el rol CLIENTE)
      await api.post("/api/v1/auth/registro", {
        nombre: form.nombre.trim(),
        apellidos: form.apellidos.trim(),
        email: form.correo.trim(),
        password: form.clave,
      });
      // 2) Inicia sesión con esas mismas credenciales para obtener el token
      await iniciarSesion(form.correo, form.clave);
      navigate("/");
    } catch (error) {
      if (error.estado === 409) setErrores({ correo: "Ese correo ya está registrado." });
      else setErrorGeneral(error.message);
    } finally {
      setCargando(false);
    }
  };

  const campo = (name, label, type = "text") => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <input id={name} name={name} type={type} className={`form-control ${errores[name] ? "is-invalid" : ""}`} value={form[name]} onChange={cambiar} />
      {errores[name] && <div className="invalid-feedback">{errores[name]}</div>}
    </div>
  );

  return (
    <Container as="main" className="py-5">
      <Row className="justify-content-center">
        <Col md={7} lg={5}>
          <h1 className="mb-3">Crear cuenta</h1>
          <form onSubmit={enviar} noValidate>
            {campo("nombre", "Nombre")}
            {campo("apellidos", "Apellidos")}
            {campo("correo", "Correo", "email")}
            {campo("clave", "Contraseña (4 a 10 caracteres)", "password")}
            {campo("repetir", "Repetir contraseña", "password")}
            {errorGeneral && <div className="alert alert-danger" role="alert">{errorGeneral}</div>}
            <button type="submit" className="btn btn-nutri w-100" disabled={cargando}>
              {cargando ? "Creando cuenta..." : "Registrarme"}
            </button>
          </form>
        </Col>
      </Row>
    </Container>
  );
}

export default Registro;
