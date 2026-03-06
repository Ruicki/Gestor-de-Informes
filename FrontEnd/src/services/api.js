export const API_URL = "http://localhost:4000/api";

export async function getInformes() {
  const res = await fetch(`${API_URL}/informes`);
  if (!res.ok) throw new Error("Error al obtener informes");
  return res.json();
}

export async function marcarInformeListo(id) {
  const res = await fetch(`${API_URL}/informes/${id}/listo`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error("Error al marcar informe como listo");
  return res.json();
}

export async function eliminarInforme(id) {
  const res = await fetch(`${API_URL}/informes/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar informe");
  return res.json();
}

export async function getClientes() {
  const res = await fetch(`${API_URL}/clientes`);
  if (!res.ok) throw new Error("Error al obtener clientes");
  return res.json();
}

export async function crearInforme(data) {
  const res = await fetch(`${API_URL}/informes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      titulo: "N/A",
      cliente: data.clienteId, // Mantenemos compatibilidad si el back lo espera
      linkInforme: "",
      ...data // Esparcimos TODOS los campos (institucion, laboratorio, etc)
    }),
  });

  if (!res.ok) throw new Error("Error al crear informe");
  return res.json();
}

export async function actualizarInforme(id, data) {
  const res = await fetch(`${API_URL}/informes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar informe");
  return res.json();
}

export async function crearCliente({ nombre, email, telefono }) {
  const res = await fetch(`${API_URL}/clientes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, email, telefono }),
  });

  if (!res.ok) throw new Error("Error al crear cliente");
  return res.json();
}

export async function actualizarCliente(id, data) {
  const res = await fetch(`${API_URL}/clientes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar cliente");
  return res.json();
}

export async function eliminarCliente(id) {
  const res = await fetch(`${API_URL}/clientes/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar cliente");
  return res.json();
}
