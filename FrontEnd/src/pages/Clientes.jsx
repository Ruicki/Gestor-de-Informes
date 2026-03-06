import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import Skeleton from "react-loading-skeleton";
import { User, Phone, Mail, Edit, Trash2, Plus, Users } from "lucide-react";
import { getClientes, crearCliente, actualizarCliente, eliminarCliente } from "../services/api";
import Modal from "../components/Modal";



export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [form, setForm] = useState({ nombre: "", email: "", telefono: "" });

  async function cargar() {
    try {
      setCargando(true);
      const data = await getClientes();
      setClientes(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Error al cargar clientes");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  function onChange(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();

    const promise = editandoId
      ? actualizarCliente(editandoId, form)
      : crearCliente(form);

    toast.promise(promise, {
      loading: 'Guardando...',
      success: () => {
        setForm({ nombre: "", email: "", telefono: "" });
        setEditandoId(null);
        setModalOpen(false);
        cargar();
        return "Guardado correctamente";
      },
      error: 'Error al guardar',
    });
  }

  function onNuevo() {
    setEditandoId(null);
    setForm({ nombre: "", email: "", telefono: "" });
    setModalOpen(true);
  }

  function onEditar(cliente) {
    setEditandoId(cliente._id);
    setForm({
      nombre: cliente.nombre,
      email: cliente.email,
      telefono: cliente.telefono
    });
    setModalOpen(true);
  }

  function onCloseModal() {
    setModalOpen(false);
    setEditandoId(null);
    setForm({ nombre: "", email: "", telefono: "" });
  }

  function onEliminar(id) {
    setDeleteId(id);
  }

  async function confirmDelete() {
    if (!deleteId) return;

    toast.promise(
      eliminarCliente(deleteId).then(() => {
        if (editandoId === deleteId) onCloseModal();
        setDeleteId(null);
        return cargar();
      }),
      {
        loading: 'Eliminando...',
        success: 'Cliente eliminado',
        error: 'No se pudo eliminar',
      }
    );
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 className="panel-title" style={{ margin: 0 }}>Clientes</h2>
          <p className="text-muted" style={{ margin: "0.2rem 0 0 0" }}>Base de datos de contactos</p>
        </div>
        <button onClick={onNuevo} className="btn btn-primary">
          <Plus size={20} /> Nuevo Cliente
        </button>
      </header>

      {/* MODAL ELIMINAR */}
      {deleteId && (
        <Modal title="¿Eliminar Cliente?" onClose={() => setDeleteId(null)}>
          <div>
            <p className="text-muted" style={{ marginBottom: "1.5rem" }}>
              ¡Cuidado! Esta acción eliminará al cliente y podría afectar a los informes asociados.
              ¿Estás seguro de continuar?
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

      {/* MODAL */}
      {modalOpen && (
        <Modal title={editandoId ? "Editar Cliente" : "Nuevo Cliente"} onClose={onCloseModal}>
          <form onSubmit={onSubmit} style={{ display: "grid", gap: "1rem" }}>
            <div>
              <label className="form-label">Nombre Completo</label>
              <input name="nombre" placeholder="Ej: Juan Pérez" value={form.nombre} onChange={onChange} required className="form-input" />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input name="email" placeholder="usuario@correo.com" type="email" value={form.email} onChange={onChange} required className="form-input" />
            </div>
            <div>
              <label className="form-label">Teléfono</label>
              <input name="telefono" placeholder="+57 300 123 4567" value={form.telefono} onChange={onChange} className="form-input" />
            </div>

            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.5rem" }}>
              <button type="button" onClick={onCloseModal} className="btn btn-secondary">Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar</button>
            </div>
          </form>
        </Modal>
      )}

      {/* LISTA */}
      <section className="panel-card">
        {cargando ? (
          <Skeleton count={5} height={60} style={{ marginBottom: '0.8rem', borderRadius: '1rem', opacity: 0.1 }} baseColor="#ffffff" highlightColor="#475569" />
        ) : clientes.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", opacity: 0.6 }}>
            <Users size={48} className="text-muted" />
            <p className="text-muted">No hay clientes registrados aún.</p>
            <button onClick={onNuevo} className="btn btn-secondary" style={{ margin: "1rem auto" }}>Crear el primero</button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {clientes.map((c) => (
              <div key={c._id} className="list-item">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                    <div style={{ background: "rgba(37,99,235,0.2)", padding: "0.8rem", borderRadius: "50%", color: "#60a5fa" }}>
                      <User size={20} />
                    </div>
                    <div>
                      <b style={{ fontSize: "1.1rem", display: "block" }} className="panel-title">{c.nombre}</b>
                      <div className="text-muted" style={{ display: "flex", gap: "1rem", marginTop: "0.3rem", fontSize: "0.9rem" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}><Mail size={14} /> {c.email}</span>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}><Phone size={14} /> {c.telefono}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button onClick={() => onEditar(c)} className="btn btn-secondary">
                      <Edit size={14} /> Editar
                    </button>
                    <button onClick={() => onEliminar(c._id)} className="btn btn-danger">
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
