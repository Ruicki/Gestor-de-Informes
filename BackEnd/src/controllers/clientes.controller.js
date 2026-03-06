const Cliente = require("../models/Cliente");

async function getClientes(req, res) {
  try {
    const clientes = await Cliente.find().sort({ _id: -1 });
    return res.json(clientes);
  } catch (err) {
    console.error("🔥 ERROR getClientes:", err);
    return res.status(500).json({ message: "Error al obtener clientes" });
  }
}

async function crearCliente(req, res) {
  try {
    const { nombre, email, telefono } = req.body;

    if (!nombre || !email) {
      return res.status(400).json({ message: "nombre y email son requeridos" });
    }

    const nuevo = await Cliente.create({ nombre, email, telefono });
    return res.status(201).json(nuevo);
  } catch (err) {
    console.error("🔥 ERROR crearCliente:", err);
    return res.status(500).json({ message: "Error al crear cliente" });
  }
}

async function actualizarCliente(req, res) {
  try {
    const { id } = req.params;
    const { nombre, email, telefono } = req.body;

    const actualizado = await Cliente.findByIdAndUpdate(
      id,
      { nombre, email, telefono },
      { new: true }
    );

    if (!actualizado) {
      return res.status(404).json({ message: "Cliente no encontrado" });
    }

    return res.json(actualizado);
  } catch (err) {
    console.error("🔥 ERROR actualizarCliente:", err);
    return res.status(500).json({ message: "Error al actualizar cliente" });
  }
}

async function eliminarCliente(req, res) {
  try {
    const { id } = req.params;
    await Cliente.findByIdAndDelete(id);
    return res.json({ message: "Cliente eliminado" });
  } catch (err) {
    console.error("🔥 ERROR eliminarCliente:", err);
    return res.status(500).json({ message: "Error al eliminar cliente" });
  }
}

module.exports = { getClientes, crearCliente, actualizarCliente, eliminarCliente };
