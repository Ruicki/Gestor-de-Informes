const express = require("express");
const router = express.Router();

const {
  getClientes,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
} = require("../controllers/clientes.controller");

const { validarCliente } = require("../helpers/validators");

router.get("/", getClientes);
router.post("/", validarCliente, crearCliente);
router.put("/:id", validarCliente, actualizarCliente);
router.delete("/:id", eliminarCliente);

module.exports = router;
