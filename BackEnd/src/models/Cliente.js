const mongoose = require("mongoose");

const ClienteSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  telefono: {
    type: String,
    default: "",
  },
});

module.exports = mongoose.model("Cliente", ClienteSchema);
