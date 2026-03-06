const express = require("express");
const router = express.Router();

const {
  getInformes,
  crearInforme,
  marcarInformeListo,
  eliminarInforme,
  actualizarInforme,
  descargarActa
} = require("../controllers/informes.controller");

const { validarInforme } = require("../helpers/validators");

router.get("/", getInformes);
router.post("/", validarInforme, crearInforme);
router.put("/:id", validarInforme, actualizarInforme);
router.put("/:id/listo", marcarInformeListo);
router.delete("/:id", eliminarInforme);
router.get("/:id/pdf", descargarActa);

module.exports = router;
