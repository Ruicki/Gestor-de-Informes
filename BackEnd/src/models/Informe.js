const mongoose = require("mongoose");

const InformeSchema = new mongoose.Schema(
  {
    titulo: { type: String, default: "N/A" },
    estado: { type: String, enum: ["pendiente", "listo"], default: "pendiente" },

    numeroUnicoCaso: { type: String, required: true },
    numeroInternoCaso: { type: String, required: true }, // SIF

    linkInforme: { type: String, default: "" },

    // --- Datos de Acta (Persistentes) ---
    laboratorio: { type: String, default: "Informática Forense" },
    nombreAtiende: { type: String, default: "Brandon Brias" },
    institucion: { type: String, default: "" },
    tipoComunicacion: { type: String, default: "correo" }, // llamada, presencial, correo, otro
    otroComunicacion: { type: String, default: "" },

    // Fechas reporte (opcionalmente sobreescribibles, sino se usa createdAt)
    fechaInforme: { type: String, default: "" },
    horaInforme: { type: String, default: "" },

    parteProceso: { type: String, default: "Fase Final / Entrega de Resultados" },
    proposito: { type: String, default: "Se notifica al cliente que las pericias solicitadas han sido completadas y el Informe Pericial correspondiente se encuentra listo para su retiro o entrega oficial." },
    acuerdos: { type: String, default: "El cliente ha sido notificado vía correo electrónico. Se deja constancia de la digitalización de esta comunicación." },
    observaciones: { type: String, default: "" },

    cliente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cliente",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Informe", InformeSchema);
