import { useEffect, useState } from "react";
import {
  getInformes,
  marcarInformeListo,
  getClientes,
  crearInforme,
  crearCliente,        // 👈 NUEVO
} from "../services/api";

export default function ListaInformes() {
  const [informes, setInformes] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [marcandoId, setMarcandoId] = useState(null);
  const [filtro, setFiltro] = useState("todos");
  const [filaAnimadaId, setFilaAnimadaId] = useState(null);
  const [creando, setCreando] = useState(false);

  // Informe
  const [nuevoInforme, setNuevoInforme] = useState({
    titulo: "",
    clienteId: "",
    linkInforme: "",
    numeroUnicoCaso: "",
    numeroInternoCaso: "",
  });

  // 🆕 Cliente nuevo
  const [nuevoCliente, setNuevoCliente] = useState({
    nombre: "",
    email: "",
    telefono: "",
  });
  const [creandoCliente, setCreandoCliente] = useState(false);

  async function cargarInformes() {
    const data = await getInformes();
    setInformes(data);
  }

  async function cargarClientes() {
    const data = await getClientes();
    setClientes(data);
  }

  useEffect(() => {
    (async () => {
      try {
        setCargando(true);
        setError("");
        await Promise.all([cargarInformes(), cargarClientes()]);
      } catch (err) {
        console.error(err);
        setError("Error al cargar datos");
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  async function handleMarcarListo(id) {
    try {
      setMarcandoId(id);
      await marcarInformeListo(id);
      await cargarInformes();

      setFilaAnimadaId(id);
      setTimeout(() => setFilaAnimadaId(null), 900);

      alert("Informe marcado como listo y correo enviado ✅");
    } catch (err) {
      console.error(err);
      alert("No se pudo marcar como listo");
    } finally {
      setMarcandoId(null);
    }
  }

  async function handleCrearInforme(e) {
    e.preventDefault();
    if (!nuevoInforme.titulo.trim() || !nuevoInforme.clienteId) {
      alert("Título y cliente son obligatorios");
      return;
    }

    try {
      setCreando(true);

      await crearInforme({
        titulo: nuevoInforme.titulo.trim(),
        clienteId: nuevoInforme.clienteId,
        linkInforme: nuevoInforme.linkInforme.trim() || undefined,
        numeroUnicoCaso: nuevoInforme.numeroUnicoCaso.trim() || undefined,
        numeroInternoCaso:
          nuevoInforme.numeroInternoCaso.trim() || undefined,
      });

      setNuevoInforme({
        titulo: "",
        clienteId: "",
        linkInforme: "",
        numeroUnicoCaso: "",
        numeroInternoCaso: "",
      });

      await cargarInformes();
      alert("Informe creado correctamente ✅");
    } catch (err) {
      console.error(err);
      alert("No se pudo crear el informe");
    } finally {
      setCreando(false);
    }
  }

  // 🆕 crear cliente desde la misma pantalla
  async function handleCrearCliente(e) {
    e.preventDefault();

    if (!nuevoCliente.nombre.trim() || !nuevoCliente.email.trim()) {
      alert("Nombre y correo son obligatorios para el cliente");
      return;
    }

    try {
      setCreandoCliente(true);

      const clienteCreado = await crearCliente({
        nombre: nuevoCliente.nombre.trim(),
        email: nuevoCliente.email.trim(),
        telefono: nuevoCliente.telefono.trim(),
      });

      alert("Cliente creado correctamente 🎉");

      // añadirlo a la lista local
      setClientes((prev) => [...prev, clienteCreado]);

      // seleccionarlo automáticamente en el informe
      setNuevoInforme((prev) => ({
        ...prev,
        clienteId: clienteCreado._id,
      }));

      // limpiar inputs de cliente
      setNuevoCliente({ nombre: "", email: "", telefono: "" });
    } catch (err) {
      console.error(err);
      alert("Error al crear el cliente");
    } finally {
      setCreandoCliente(false);
    }
  }

  if (cargando) return <p className="info-text">Cargando...</p>;
  if (error) return <p className="info-text">{error}</p>;
  if (!informes.length && !clientes.length)
    return <p className="info-text">No hay datos.</p>;

  const total = informes.length;
  const listos = informes.filter((i) => i.estado === "listo").length;
  const pendientes = informes.filter((i) => i.estado === "pendiente").length;

  const informesFiltrados =
    filtro === "todos"
      ? informes
      : informes.filter((i) => i.estado === filtro);

  return (
    <>
      {/* Resumen */}
      <div className="summary-row">
        <span className="summary-pill">
          <strong>{pendientes}</strong> pendientes
        </span>
        <span className="summary-pill">
          <strong>{listos}</strong> listos
        </span>
        <span className="summary-pill">
          <strong>{total}</strong> en total
        </span>
      </div>

      {/* 🆕 Formulario crear cliente */}
      <h3>Crear cliente</h3>
      <form className="create-form" onSubmit={handleCrearCliente}>
        <input
          type="text"
          placeholder="Nombre del cliente"
          value={nuevoCliente.nombre}
          onChange={(e) =>
            setNuevoCliente((prev) => ({ ...prev, nombre: e.target.value }))
          }
        />

        <input
          type="email"
          placeholder="Correo del cliente"
          value={nuevoCliente.email}
          onChange={(e) =>
            setNuevoCliente((prev) => ({ ...prev, email: e.target.value }))
          }
        />

        <button
          type="submit"
          className="btn btn-secondary"
          disabled={creandoCliente}
        >
          {creandoCliente ? "Creando..." : "Crear cliente"}
        </button>
      </form>

      <hr />

      {/* Formulario crear informe */}
      <h3>Crear informe</h3>
      <form className="create-form" onSubmit={handleCrearInforme}>
        <input
          type="text"
          placeholder="Título del informe"
          value={nuevoInforme.titulo}
          onChange={(e) =>
            setNuevoInforme((prev) => ({ ...prev, titulo: e.target.value }))
          }
        />

        <select
          value={nuevoInforme.clienteId}
          onChange={(e) =>
            setNuevoInforme((prev) => ({ ...prev, clienteId: e.target.value }))
          }
        >
          <option value="">Selecciona un cliente</option>
          {clientes.map((c) => (
            <option key={c._id} value={c._id}>
              {c.nombre} ({c.email})
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Número único de caso"
          value={nuevoInforme.numeroUnicoCaso}
          onChange={(e) =>
            setNuevoInforme((prev) => ({
              ...prev,
              numeroUnicoCaso: e.target.value,
            }))
          }
        />

        <input
          type="text"
          placeholder="Número interno / SIF"
          value={nuevoInforme.numeroInternoCaso}
          onChange={(e) =>
            setNuevoInforme((prev) => ({
              ...prev,
              numeroInternoCaso: e.target.value,
            }))
          }
        />

        <button type="submit" className="btn btn-primary" disabled={creando}>
          {creando ? "Creando..." : "Crear informe"}
        </button>
      </form>

      {/* Filtros */}
      <div className="filters-row">
        <button
          className={`filter-btn ${filtro === "todos" ? "active" : ""}`}
          onClick={() => setFiltro("todos")}
        >
          Todos
        </button>
        <button
          className={`filter-btn ${filtro === "pendiente" ? "active" : ""}`}
          onClick={() => setFiltro("pendiente")}
        >
          Pendientes
        </button>
        <button
          className={`filter-btn ${filtro === "listo" ? "active" : ""}`}
          onClick={() => setFiltro("listo")}
        >
          Listos
        </button>
      </div>

      {/* Tabla */}
      <div className="table-wrapper">
        <table className="informes-table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Responsable</th>
              <th>N° único caso</th>
              <th>N° interno / SIF</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {informesFiltrados.map((inf) => (
              <tr
                key={inf._id}
                className={
                  filaAnimadaId === inf._id ? "row-just-updated" : ""
                }
              >
                <td>{inf.titulo}</td>
                <td>{inf.cliente?.nombre}</td>
                <td>{inf.numeroUnicoCaso || "-"}</td>
                <td>{inf.numeroInternoCaso || "-"}</td>
                <td>
                  <span
                    className={
                      "badge " +
                      (inf.estado === "listo"
                        ? "badge-listo"
                        : "badge-pendiente")
                    }
                  >
                    {inf.estado}
                  </span>
                </td>
                <td style={{ textAlign: "center" }}>
                  {inf.estado === "pendiente" ? (
                    <button
                      className="btn btn-primary"
                      onClick={() => handleMarcarListo(inf._id)}
                      disabled={marcandoId === inf._id}
                    >
                      {marcandoId === inf._id ? "Marcando..." : "Marcar listo"}
                    </button>
                  ) : (
                    <span className="badge badge-listo">✅ Listo</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
