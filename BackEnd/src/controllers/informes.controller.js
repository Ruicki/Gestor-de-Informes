const { buildPDF } = require("../helpers/pdfGenerator");
const Informe = require("../models/Informe");
const Cliente = require("../models/Cliente");
const { sendInformeListoEmail } = require("../config/mailer");

async function descargarActa(req, res) {
  try {
    const { id } = req.params;

    // Ahora recuperamos todo de la BD, no usamos Query Params
    const informe = await Informe.findById(id).populate("cliente");

    if (!informe) return res.status(404).send("Informe no encontrado");

    // Headers para descarga
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=Acta-${informe.numeroUnicoCaso}.pdf`);

    buildPDF(
      (chunk) => res.write(chunk),
      () => res.end(),
      informe
    );

  } catch (error) {
    console.error(error);
    res.status(500).send("Error al generar PDF");
  }
}

async function getInformes(req, res) {
  try {
    // ✅ POPULATE para traer datos del cliente (nombre, email)
    const informes = await Informe.find().populate("cliente").sort({ _id: -1 });
    res.json(informes);
  } catch (err) {
    console.error("getInformes:", err);
    res.status(500).json({ message: "Error al obtener informes" });
  }
}

async function crearInforme(req, res) {
  try {
    const nuevo = await Informe.create(req.body);
    res.status(201).json(nuevo);
  } catch (err) {
    console.error("crearInforme:", err);
    res.status(500).json({ message: "Error al crear informe" });
  }
}

async function marcarInformeListo(req, res) {
  try {
    const { id } = req.params;

    // 1) Marcar informe como listo
    const informe = await Informe.findByIdAndUpdate(
      id,
      {
        estado: "listo",
        fechaInforme: new Date().toLocaleDateString('es-PA', { timeZone: 'America/Panama' }),
        horaInforme: new Date().toLocaleTimeString('es-PA', { timeZone: 'America/Panama', hour: '2-digit', minute: '2-digit', hour12: true })
      },
      { new: true }
    );

    if (!informe) {
      return res.status(404).json({ message: "Informe no encontrado" });
    }

    // 2) Si NO hay cliente, terminar aquí (sin correo)
    const clienteId = informe.cliente || informe.clienteId;
    if (!clienteId) {
      console.log("ℹ️ Informe marcado como listo SIN cliente, no se envía correo");

      return res.json({
        message: "Informe marcado como listo (sin cliente, sin correo)",
        informe,
      });
    }

    // 3) Buscar cliente
    const cliente = await Cliente.findById(clienteId);
    if (!cliente) {
      console.log("⚠️ Cliente no encontrado, informe marcado como listo");

      return res.json({
        message: "Informe marcado como listo (cliente no encontrado, sin correo)",
        informe,
      });
    }

    // 4) Enviar correo SOLO si hay cliente válido
    await sendInformeListoEmail({
      to: cliente.email,
      sif: `SIF-PA-${informe.numeroInternoCaso}`,
      numeroUnicoCaso: informe.numeroUnicoCaso,
    });

    return res.json({
      message: "Informe marcado como listo y correo enviado",
      informe,
    });
  } catch (err) {
    console.error("❌ marcarInformeListo ERROR REAL:", err);
    return res.status(500).json({
      message: "Error al marcar informe como listo",
      error: err.message,
    });
  }
}

async function eliminarInforme(req, res) {
  try {
    const { id } = req.params;
    await Informe.findByIdAndDelete(id);
    res.json({ message: "Informe eliminado" });
  } catch (err) {
    console.error("eliminarInforme:", err);
    res.status(500).json({ message: "Error al eliminar informe" });
  }
}

async function actualizarInforme(req, res) {
  try {
    const { id } = req.params;
    const actualizado = await Informe.findByIdAndUpdate(id, req.body, { new: true });
    if (!actualizado) return res.status(404).json({ message: "Informe no encontrado" });
    res.json(actualizado);
  } catch (err) {
    console.error("actualizarInforme:", err);
    res.status(500).json({ message: "Error al actualizar informe" });
  }
}

module.exports = {
  getInformes,
  crearInforme,
  marcarInformeListo,
  eliminarInforme,
  actualizarInforme,
  descargarActa
};
