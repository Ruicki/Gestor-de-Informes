import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import Skeleton from "react-loading-skeleton";
import {
  Trash2,
  Edit,
  Send,
  CheckCircle,
  FileText,
  Hash,
  User,
  Search,
  AlertTriangle,
  Plus
} from "lucide-react";

import { getInformes, marcarInformeListo, eliminarInforme, actualizarInforme, getClientes, actualizarCliente, crearInforme, API_URL } from "../services/api";
import Modal from "../components/Modal";

export default function PanelAdmin() {
  const [informes, setInformes] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");

  // Edición
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState({
    numeroUnicoCaso: "",
    numeroInternoCaso: "",
    clienteId: "",
    // Campos Acta
    laboratorio: "Informática Forense",
    nombreAtiende: "Brandon Brias",
    institucion: "",
    fechaInforme: "",
    horaInforme: "",
    tipoComunicacion: "correo",
    otroComunicacion: "",
    parteProceso: "Fase Final / Entrega de Resultados",
    proposito: "Se notifica al cliente que las pericias solicitadas han sido completadas y el Informe Pericial correspondiente se encuentra listo para su retiro o entrega oficial.",
    acuerdos: "El cliente ha sido notificado vía correo electrónico. Se deja constancia de la digitalización de esta comunicación.",
    observaciones: ""
  });

  // Verificación de Envío (Pre-flight Check)
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    informe: null,
    emailDestino: "" // Para editar
  });

  // Eliminación
  const [deleteId, setDeleteId] = useState(null);

  async function cargar() {
    try {
      setCargando(true);
      const [infData, cliData] = await Promise.all([getInformes(), getClientes()]);
      setInformes(Array.isArray(infData) ? infData : []);
      setClientes(Array.isArray(cliData) ? cliData : []);
    } catch (e) {
      toast.error("Error al cargar datos");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  // --- LOGICA DESCARGA PDF DIRECTA ---
  function onDescargarPdf(id) {
    const url = `${API_URL}/informes/${id}/pdf`;
    window.open(url, '_blank');
  }

  // --- LOGICA DE ENVIO CON VERIFICACION ---
  function onAbrirConfirmacion(inf) {
    const emailOriginal = inf.cliente?.email || "";
    setConfirmModal({
      open: true,
      informe: inf,
      emailDestino: emailOriginal,
    });
  }

  async function onConfirmarEnvio() {
    const { informe, emailDestino } = confirmModal;
    if (!informe) return;

    // CERRAR MODAL INMEDIATAMENTE (UX Sutil)
    setConfirmModal({ open: false, informe: null, emailDestino: "" });

    // Verificar si el email cambió
    const emailOriginal = informe.cliente?.email;
    const emailCambio = emailDestino !== emailOriginal;

    const promise = (async () => {
      // 1. Actualizar cliente si cambió el email
      if (emailCambio && informe.cliente?._id) {
        await actualizarCliente(informe.cliente._id, {
          ...informe.cliente,
          email: emailDestino
        });
      }

      // 2. Enviar el informe
      const res = await marcarInformeListo(informe._id);

      if (res.message && res.message.includes("sin correo")) {
        throw new Error(res.message);
      }
      return res.message || "Enviado correctamente";
    })();

    toast.promise(promise.then(() => cargar()), {
      loading: 'Enviando correo...',
      success: (msg) => msg || 'Enviado con éxito',
      error: (err) => `Error: ${err.message}`,
    });
  }

  // ---

  async function onDelete(id) {
    setDeleteId(id);
  }

  async function confirmDelete() {
    if (!deleteId) return;

    toast.promise(
      eliminarInforme(deleteId).then(() => {
        setDeleteId(null);
        return cargar();
      }),
      {
        loading: 'Eliminando...',
        success: 'Informe eliminado',
        error: 'No se pudo eliminar',
      }
    );
  }

  // Lógica de Edición
  function onEditar(inf) {
    setEditandoId(inf._id);
    setForm({
      numeroUnicoCaso: inf.numeroUnicoCaso,
      numeroInternoCaso: inf.numeroInternoCaso,
      clienteId: inf.cliente?._id || inf.cliente || "",
      // Campos Acta (Si no existen en DB, usa defaults de estado inicial, 
      // pero aquí sobreescribimos con lo que tenga `inf` o defaults)
      laboratorio: inf.laboratorio || "Informática Forense",
      nombreAtiende: inf.nombreAtiende || "Brandon Brias",
      institucion: inf.institucion || "",
      fechaInforme: inf.fechaInforme || new Date().toLocaleDateString('es-PA'),
      horaInforme: inf.horaInforme || new Date().toLocaleTimeString('es-PA'),
      tipoComunicacion: inf.tipoComunicacion || "correo",
      otroComunicacion: inf.otroComunicacion || "",
      parteProceso: inf.parteProceso || "Fase Final / Entrega de Resultados",
      proposito: inf.proposito || "Se notifica al cliente que las pericias solicitadas han sido completadas y el Informe Pericial correspondiente se encuentra listo para su retiro o entrega oficial.",
      acuerdos: inf.acuerdos || "El cliente ha sido notificado vía correo electrónico. Se deja constancia de la digitalización de esta comunicación.",
      observaciones: inf.observaciones || ""
    });
  }

  function onCancelarEdicion() {
    setEditandoId(null);
    setForm({
      numeroUnicoCaso: "",
      numeroInternoCaso: "",
      clienteId: "",
      laboratorio: "Informática Forense",
      nombreAtiende: "Brandon Brias",
      institucion: "",
      fechaInforme: "",
      horaInforme: "",
      tipoComunicacion: "correo",
      otroComunicacion: "",
      parteProceso: "Fase Final / Entrega de Resultados",
      proposito: "Se notifica al cliente que las pericias solicitadas han sido completadas y el Informe Pericial correspondiente se encuentra listo para su retiro o entrega oficial.",
      acuerdos: "El cliente ha sido notificado vía correo electrónico. Se deja constancia de la digitalización de esta comunicación.",
      observaciones: ""
    });
  }

  function onChangeForm(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function onGuardarEdicion(e) {
    e.preventDefault();

    const promise = (async () => {
      if (editandoId === "NUEVO") {
        return crearInforme(form);
      } else {
        return actualizarInforme(editandoId, form);
      }
    })();

    toast.promise(
      promise.then(() => {
        setEditandoId(null);
        return cargar();
      }),
      {
        loading: 'Guardando...',
        success: 'Informe guardado exitosamente',
        error: 'Error al guardar',
      }
    );
  }

  // Filtrado
  // Filtrado
  const informesFiltrados = informes.filter(i => {
    if (!busqueda) return true;
    const term = busqueda.toLowerCase();
    const caso = i.numeroUnicoCaso?.toLowerCase() || "";
    const sif = i.numeroInternoCaso?.toLowerCase() || "";
    const cli = i.cliente?.nombre?.toLowerCase() || "";
    return caso.includes(term) || sif.includes(term) || cli.includes(term);
  });

  return (
    <div style={{ display: "grid", gap: "1.5rem", width: "100%", maxWidth: "960px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
        <div>
          <h2 className="panel-title" style={{ margin: 0 }}>Administrador de informes</h2>
          <p className="text-muted" style={{ margin: "0.2rem 0 0 0" }}>Gestiona y envía informes a tus clientes</p>
        </div>
      </header>



      {/* MODAL PRE-FLIGHT CHECK (VERIFICACIÓN) */}
      {confirmModal.open && (
        <Modal title="Confirmar Envío" onClose={() => setConfirmModal({ ...confirmModal, open: false })}>
          <div style={{ display: "grid", gap: "1rem" }}>
            <div className="section-card" style={{ borderColor: "rgba(37,99,235,0.2)" }}>
              <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.9rem" }} className="section-legend">Estás a punto de enviar el informe:</p>
              <strong style={{ fontSize: "1.1rem" }}>{confirmModal.informe?.numeroUnicoCaso}</strong>
            </div>

            <div>
              <label className="form-label">Destinatario:</label>
              <input
                className="form-input"
                value={confirmModal.informe?.cliente?.nombre || "Sin nombre"}
                disabled
                style={{ opacity: 0.6, cursor: "not-allowed" }}
              />
            </div>

            <div>
              <label className="form-label">Correo Electrónico (Verifícalo bien):</label>
              <input
                className="form-input"
                value={confirmModal.emailDestino}
                onChange={(e) => setConfirmModal(prev => ({ ...prev, emailDestino: e.target.value }))}
                style={{
                  borderColor: confirmModal.emailDestino.includes(".co") && !confirmModal.emailDestino.includes(".com") ? "#f59e0b" : ""
                }}
              />
              {(confirmModal.emailDestino.endsWith(".co") || confirmModal.emailDestino.includes("gmai.com")) && (
                <small style={{ color: "#fbbf24", display: "flex", alignItems: "center", gap: "0.3rem", marginTop: "0.4rem" }}>
                  <AlertTriangle size={12} /> Posible error de escritura en el correo.
                </small>
              )}
              <small className="text-muted" style={{ display: "block", marginTop: "0.3rem" }}>
                ℹ️ Si corriges el correo aquí, se actualizará en la ficha del cliente.
              </small>
            </div>

            <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", justifyContent: "flex-end" }}>
              <button
                onClick={() => setConfirmModal({ ...confirmModal, open: false })}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
              <button
                onClick={onConfirmarEnvio}
                className="btn btn-primary"
                style={{ background: "#16a34a", borderColor: "#16a34a" }}
              >
                <Send size={16} /> Confirmar y Enviar
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL ELIMINAR */}
      {deleteId && (
        <Modal title="¿Eliminar Informe?" onClose={() => setDeleteId(null)}>
          <div>
            <p className="text-muted" style={{ marginBottom: "1.5rem" }}>
              Esta acción es irreversible. Se eliminará el registro del informe permanentemente.
            </p>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <button onClick={() => setDeleteId(null)} className="btn btn-secondary">Cancelar</button>
              <button onClick={confirmDelete} className="btn btn-danger">
                <Trash2 size={16} /> Eliminar
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL DE EDICIÓN (FORMULARIO COMPLETO) */}
      {editandoId && (
        <Modal title={editandoId === "NUEVO" ? "Nuevo Informe" : "Editar Informe"} onClose={onCancelarEdicion}>
          <form onSubmit={onGuardarEdicion} style={{ display: "grid", gap: "1.2rem", maxHeight: "70vh", overflowY: "auto", paddingRight: "0.5rem" }}>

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
              <legend className="section-legend">Datos del Acta (Persistal)</legend>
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
              <button type="button" onClick={onCancelarEdicion} className="btn btn-secondary">Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar Informe</button>
            </div>
          </form>
        </Modal>
      )}

      {/* SEARCH BAR & LIST */}
      <section className="panel-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "1rem" }}>
          <h3 className="panel-title" style={{ fontSize: "1.3rem", margin: 0 }}>Listado de Informes</h3>

          <div className="form-input" style={{ display: "flex", alignItems: "center", padding: "0.4rem 0.8rem", width: "auto", minWidth: "250px" }}>
            <Search size={16} className="text-muted" />
            <input
              placeholder="Buscar por NUC, SIF o Cliente..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ background: "transparent", border: "none", color: "inherit", outline: "none", marginLeft: "0.5rem", fontSize: "0.9rem", width: "100%" }}
            />
          </div>
        </div>

        {cargando ? (
          <Skeleton count={5} height={80} style={{ marginBottom: '1rem', borderRadius: '1rem', opacity: 0.1 }} baseColor="#ffffff" highlightColor="#475569" />
        ) : informesFiltrados.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", opacity: 0.6 }}>
            <FileText size={48} className="text-muted" />
            <p className="text-muted">No se encontraron resultados.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {informesFiltrados.map((inf) => (
              <div key={inf._id} className="list-item">
                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>

                  {/* BADGE ESTADO */}
                  <div className={`badge ${inf.estado === "listo" ? "badge-listo" : "badge-pendiente"}`}>
                    {inf.estado === "listo" ? <CheckCircle size={14} /> : <FileText size={14} />}
                    <span style={{ textTransform: "capitalize", marginLeft: "0.3rem" }}>
                      {inf.estado === "listo" ? "Entregado" : inf.estado}
                    </span>
                  </div>

                  {/* PROPIEDADES */}
                  <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.9rem" }} className="text-muted">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <Hash size={14} style={{ opacity: 0.5 }} />
                      <strong style={{ color: "inherit" }}>{inf.numeroUnicoCaso}</strong>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <span style={{ opacity: 0.7, fontSize: "0.8rem", border: "1px solid currentColor", padding: "0 0.3rem", borderRadius: "4px" }}>SIF</span>
                      SIF-PA-{inf.numeroInternoCaso}
                    </div>
                  </div>

                  {/* ACCIONES */}
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    {inf.estado === "listo" ? (
                      <button disabled className="btn btn-success-disabled">
                        <CheckCircle size={16} /> Entregado
                      </button>
                    ) : (
                      <button
                        onClick={() => onAbrirConfirmacion(inf)}
                        className="btn btn-primary"
                        title="Enviar correo"
                      >
                        <Send size={16} /> Enviar
                      </button>
                    )}

                    {inf.estado === "listo" && (
                      <button
                        onClick={() => onDescargarPdf(inf._id)}
                        className="btn btn-secondary"
                        title="Descargar Acta (PDF)"
                        style={{ color: "#f472b6", borderColor: "rgba(244, 114, 182, 0.3)" }}
                      >
                        <FileText size={16} />
                      </button>
                    )}

                    <button onClick={() => onEditar(inf)} className="btn btn-secondary" title="Editar">
                      <Edit size={16} />
                    </button>

                    <button onClick={() => onDelete(inf._id)} className="btn btn-danger" title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* INFO CLIENTE */}
                < div style={{ marginTop: "0.75rem", paddingTop: "0.75rem", borderTop: "1px solid rgba(148,163,184,0.1)", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem" }} className="text-muted">
                  <User size={14} />
                  {inf.cliente?.nombre ? (
                    <span>{inf.cliente.nombre} <span style={{ opacity: 0.6 }}>({inf.cliente.email})</span></span>
                  ) : (
                    <span style={{ color: "#f87171" }}>Sin cliente asignado</span>
                  )}
                  {inf.institucion && (
                    <span style={{ marginLeft: "auto", background: "rgba(255,255,255,0.05)", padding: "0 0.4rem", borderRadius: "4px" }}>
                      {inf.institucion}
                    </span>
                  )}
                </div>
              </div>
            ))
            }
          </div >
        )}
      </section >
    </div >
  );
}
