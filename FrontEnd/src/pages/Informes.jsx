import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import Skeleton from "react-loading-skeleton";
import { FilePlus, Hash, User, FileText, CheckCircle, Clock, Search, Plus } from "lucide-react";
import { getClientes, getInformes, crearInforme } from "../services/api";
import Modal from "../components/Modal";



export default function Informes() {
  const [clientes, setClientes] = useState([]);
  const [informes, setInformes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  // Form State Completo
  const [form, setForm] = useState({
    numeroUnicoCaso: "",
    numeroInternoCaso: "",
    clienteId: "",
    laboratorio: "Informática Forense",
    nombreAtiende: "Brandon Brias",
    institucion: "",
    fechaInforme: new Date().toLocaleDateString('es-PA'),
    horaInforme: new Date().toLocaleTimeString('es-PA'),
    tipoComunicacion: "correo",
    otroComunicacion: "",
    parteProceso: "Fase Final / Entrega de Resultados",
    proposito: "Se notifica al cliente que las pericias solicitadas han sido completadas y el Informe Pericial correspondiente se encuentra listo para su retiro o entrega oficial.",
    acuerdos: "El cliente ha sido notificado vía correo electrónico. Se deja constancia de la digitalización de esta comunicación.",
    observaciones: ""
  });

  // Form State




  async function cargarTodo() {
    try {
      setCargando(true);
      const [cli, inf] = await Promise.all([getClientes(), getInformes()]);
      setClientes(Array.isArray(cli) ? cli : []);
      setInformes(Array.isArray(inf) ? inf : []);
    } catch (e) {
      toast.error("Error al cargar datos");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarTodo();
  }, []);

  function onSubmit(e) {
    e.preventDefault();

    if (!form.clienteId) {
      toast.error("Selecciona un cliente.");
      return;
    }

    toast.promise(
      crearInforme(form).then(async () => {
        setModalOpen(false);
        // Reset form
        setForm({
          numeroUnicoCaso: "",
          numeroInternoCaso: "",
          clienteId: "",
          laboratorio: "Informática Forense",
          nombreAtiende: "Brandon Brias",
          institucion: "",
          fechaInforme: new Date().toLocaleDateString('es-PA'),
          horaInforme: new Date().toLocaleTimeString('es-PA'),
          tipoComunicacion: "correo",
          otroComunicacion: "",
          parteProceso: "Fase Final / Entrega de Resultados",
          proposito: "Se notifica al cliente que las pericias solicitadas han sido completadas y el Informe Pericial correspondiente se encuentra listo para su retiro o entrega oficial.",
          acuerdos: "El cliente ha sido notificado vía correo electrónico. Se deja constancia de la digitalización de esta comunicación.",
          observaciones: ""
        });
        await cargarTodo();
      }),
      {
        loading: 'Creando informe...',
        success: 'Informe creado exitosamente',
        error: 'No se pudo crear el informe',
      }
    );
  }

  function onChangeForm(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  // LOGICA DE FILTRO Y BÚSQUEDA
  const informesFiltrados = informes.filter((i) => {
    // 1. Filtro por Estado
    if (filtro !== "todos" && i.estado !== filtro) return false;

    // 2. Filtro por Búsqueda (Texto)
    if (busqueda.trim()) {
      const term = busqueda.toLowerCase();
      const caso = i.numeroUnicoCaso?.toLowerCase() || "";
      const sif = i.numeroInternoCaso?.toLowerCase() || "";
      const clienteName = i.cliente?.nombre?.toLowerCase() || "";

      return caso.includes(term) || sif.includes(term) || clienteName.includes(term);
    }

    return true;
  });

  // conteos + filtro
  const total = informes.length;
  const pendientes = informes.filter((i) => i.estado === "pendiente").length;
  const listos = informes.filter((i) => i.estado === "listo").length;

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
        <div>
          <h2 className="panel-title" style={{ margin: 0 }}>Informes</h2>
          <p className="text-muted" style={{ margin: "0.2rem 0 0 0" }}>Crea y visualiza el estado de tus casos</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn btn-primary">
          <Plus size={16} /> Nuevo Informe
        </button>
      </header>

      {/* MODAL CREACION */}
      {modalOpen && (
        <Modal title="Nuevo Informe" onClose={() => setModalOpen(false)}>
          <form onSubmit={onSubmit} style={{ display: "grid", gap: "1.2rem", maxHeight: "70vh", overflowY: "auto", paddingRight: "0.5rem" }}>

            {/* 1. Datos del Casos */}
            <fieldset className="section-card">
              <legend className="section-legend">Datos del Caso</legend>
              <div style={{ display: "grid", gap: "0.8rem", gridTemplateColumns: "1fr 1fr" }}>
                <div>
                  <label className="form-label">Número de Caso (NUC)</label>
                  <input
                    className="form-input"
                    name="numeroUnicoCaso"
                    value={form.numeroUnicoCaso}
                    onChange={onChangeForm}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">SIF / Nro Interno</label>
                  <input
                    className="form-input"
                    name="numeroInternoCaso"
                    value={form.numeroInternoCaso}
                    onChange={onChangeForm}
                    required
                  />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label className="form-label">Cliente / Solicitante</label>
                  <select
                    className="form-select"
                    name="clienteId"
                    value={form.clienteId}
                    onChange={onChangeForm}
                    required
                  >
                    <option value="">Selecciona Cliente...</option>
                    {clientes.map(c => <option key={c._id} value={c._id}>{c.nombre} ({c.email})</option>)}
                  </select>
                </div>
              </div>
            </fieldset>

            {/* 2. Datos del Acta (Persistentes) */}
            <fieldset className="section-card">
              <legend className="section-legend">Datos del Acta</legend>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.8rem" }}>
                <div style={{ gridColumn: "span 2" }}>
                  <label className="form-label">Institución (Solicitante)</label>
                  <input className="form-input" name="institucion" value={form.institucion} onChange={onChangeForm} placeholder="Ej. Ministerio Público" />
                </div>
                <div>
                  <label className="form-label">Laboratorio/Área</label>
                  <input className="form-input" name="laboratorio" value={form.laboratorio} onChange={onChangeForm} />
                </div>
                <div>
                  <label className="form-label">Quien atiende</label>
                  <input className="form-input" name="nombreAtiende" value={form.nombreAtiende} onChange={onChangeForm} />
                </div>
                <div>
                  <label className="form-label">Fecha (Acta)</label>
                  <input className="form-input" name="fechaInforme" value={form.fechaInforme} onChange={onChangeForm} />
                </div>
                <div>
                  <label className="form-label">Hora (Acta)</label>
                  <input className="form-input" name="horaInforme" value={form.horaInforme} onChange={onChangeForm} />
                </div>
              </div>

              <div style={{ marginTop: "0.8rem" }}>
                <label className="form-label">Tipo de Comunicación</label>
                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  {["llamada", "presencial", "correo", "otro"].map(tipo => (
                    <label key={tipo} style={{ display: "flex", alignItems: "center", gap: "0.3rem", cursor: "pointer" }} className="text-muted">
                      <input
                        type="radio"
                        name="tipoComunicacion"
                        value={tipo}
                        checked={form.tipoComunicacion === tipo}
                        onChange={onChangeForm}
                      />
                      <span style={{ textTransform: "capitalize" }}>{tipo}</span>
                    </label>
                  ))}
                </div>
                {form.tipoComunicacion === "otro" && (
                  <input
                    className="form-input"
                    name="otroComunicacion"
                    style={{ marginTop: "0.5rem" }}
                    placeholder="Especifique..."
                    value={form.otroComunicacion}
                    onChange={onChangeForm}
                  />
                )}
              </div>
            </fieldset>

            {/* 3. Cuerpo del Documento */}
            <fieldset className="section-card">
              <legend className="section-legend">Contenido del Acta</legend>
              <div style={{ display: "grid", gap: "0.8rem" }}>
                <div>
                  <label className="form-label">Parte del Proceso</label>
                  <input className="form-input" name="parteProceso" value={form.parteProceso} onChange={onChangeForm} />
                </div>
                <div>
                  <label className="form-label">Propósito</label>
                  <textarea
                    className="form-input"
                    name="proposito"
                    style={{ minHeight: "60px", fontSize: "0.85rem", resize: "vertical" }}
                    value={form.proposito}
                    onChange={onChangeForm}
                  />
                </div>
                <div>
                  <label className="form-label">Acuerdos/Instrucciones</label>
                  <textarea
                    className="form-input"
                    name="acuerdos"
                    style={{ minHeight: "60px", fontSize: "0.85rem", resize: "vertical" }}
                    value={form.acuerdos}
                    onChange={onChangeForm}
                  />
                </div>
                <div>
                  <label className="form-label">Observaciones</label>
                  <textarea
                    className="form-input"
                    name="observaciones"
                    style={{ minHeight: "50px", resize: "vertical" }}
                    value={form.observaciones}
                    onChange={onChangeForm}
                    placeholder="Información adicional..."
                  />
                </div>
              </div>
            </fieldset>

            <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", justifyContent: "flex-end", position: "sticky", bottom: -1, background: "#0f172a", padding: "10px 0", borderTop: "1px solid rgba(148, 163, 184, 0.2)" }}>
              <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Cancelar</button>
              <button type="submit" className="btn btn-primary">Crear Informe</button>
            </div>
          </form>
        </Modal>
      )}

      {/* LISTA DE INFORMES (FULL WIDTH) */}
      <div style={{ maxWidth: "100%" }}>
        {/* BARRA DE BÚSQUEDA */}
        <div className="panel-card" style={{ padding: "0.75rem 1rem", display: "flex", gap: "0.8rem", alignItems: "center" }}>
          <Search size={20} className="text-muted" />
          <input
            placeholder="Buscar por cliente, caso o SIF..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{
              border: "none",
              background: "transparent",
              padding: "0.2rem",
              margin: 0,
              outline: "none",
              width: "100%",
              color: "inherit",
              fontSize: "0.95rem"
            }}
          />
        </div>

        {/* Filtros */}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`filter-btn ${filtro === "todos" ? "active" : ""}`}
            onClick={() => setFiltro("todos")}
          >
            Todo
            <span style={{ opacity: 0.6, fontSize: "0.8em", marginLeft: "0.2rem" }}>{total}</span>
          </button>
          <button
            type="button"
            className={`filter-btn ${filtro === "pendiente" ? "active" : ""}`}
            onClick={() => setFiltro("pendiente")}
          >
            <Clock size={14} style={{ marginRight: "0.3rem" }} /> Pendientes
            <span style={{ opacity: 0.6, fontSize: "0.8em", marginLeft: "0.2rem" }}>{pendientes}</span>
          </button>
          <button
            type="button"
            className={`filter-btn ${filtro === "listo" ? "active" : ""}`}
            onClick={() => setFiltro("listo")}
          >
            <CheckCircle size={14} style={{ marginRight: "0.3rem" }} /> Entregados
            <span style={{ opacity: 0.6, fontSize: "0.8em", marginLeft: "0.2rem" }}>{listos}</span>
          </button>
        </div>

        <section>
          {cargando ? (
            <Skeleton count={4} height={100} style={{ marginBottom: '1rem', borderRadius: '1rem', opacity: 0.1 }} baseColor="#ffffff" highlightColor="#475569" />
          ) : informesFiltrados.length === 0 ? (
            <div className="panel-card" style={{ padding: "2rem", textAlign: "center", opacity: 0.6, borderStyle: "dashed", boxShadow: "none", background: "transparent" }}>
              <p className="text-muted">No se encontraron resultados.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "0.75rem" }}>
              {informesFiltrados.map((inf) => (
                <div key={inf._id} className="list-item">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.8rem" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                      <span style={{ fontSize: "1.1rem", fontWeight: "bold" }} className="panel-title">{inf.numeroUnicoCaso}</span>
                      <span className="text-muted" style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                        <Hash size={12} /> SIF-PA-{inf.numeroInternoCaso}
                      </span>
                    </div>
                    <div className={`badge ${inf.estado === "listo" ? "badge-listo" : "badge-pendiente"}`}>
                      {inf.estado === "listo" ? "Entregado" : inf.estado}
                    </div>
                  </div>

                  <div className="text-muted" style={{ display: "flex", alignItems: "center", gap: "0.5rem", paddingTop: "0.8rem", borderTop: "1px solid rgba(148,163,184,0.1)", fontSize: "0.9rem" }}>
                    <User size={14} />
                    {inf.cliente?.nombre ? (
                      <span>{inf.cliente.nombre} <span style={{ opacity: 0.6, fontSize: "0.85em" }}>({inf.cliente.email})</span></span>
                    ) : "Sin cliente"}
                    {inf.institucion && (
                      <span style={{ marginLeft: "auto", background: "rgba(255,255,255,0.05)", padding: "0 0.4rem", borderRadius: "4px" }}>
                        {inf.institucion}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .responsive-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div >
  );
}
