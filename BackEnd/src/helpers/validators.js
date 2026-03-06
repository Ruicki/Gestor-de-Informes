const { check, validationResult } = require("express-validator");
const mongoose = require("mongoose");

// Middleware genérico para mostrar errores si fallan las validaciones
const validarResultados = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        // Retornamos 400 Bad Request con la lista de errores
        return res.status(400).json({
            message: "Error de validación",
            errors: errors.array(),
        });
    }
    next();
};

const validarCliente = [
    check("nombre")
        .exists()
        .withMessage("El nombre es requerido")
        .notEmpty()
        .withMessage("El nombre no puede estar vacío"),
    check("email")
        .exists()
        .withMessage("El email es requerido")
        .isEmail()
        .withMessage("Debe ser un email válido"),
    (req, res, next) => validarResultados(req, res, next),
];

const validarInforme = [
    check("clienteId")
        .exists()
        .withMessage("El clienteId es requerido")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("El clienteId debe ser un ID válido de Mongo"),
    check("numeroUnicoCaso")
        .exists()
        .withMessage("El número único de caso es requerido")
        .notEmpty()
        .withMessage("No puede estar vacío"),
    check("numeroInternoCaso")
        .exists()
        .withMessage("El número interno de caso es requerido")
        .notEmpty()
        .withMessage("No puede estar vacío"),
    (req, res, next) => validarResultados(req, res, next),
];

module.exports = { validarCliente, validarInforme };
