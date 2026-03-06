const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const clientesRoutes = require("./routes/clientes.routes");
const informesRoutes = require("./routes/informes.routes");

const app = express();

app.use(morgan("dev"));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas de la API
app.use("/api/clientes", clientesRoutes);
app.use("/api/informes", informesRoutes);

// Frontend estático
const publicPath = path.join(__dirname, "../public");
app.use(express.static(publicPath));

// SPA fallback (no /api)
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

// Middleware Global de Errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Ocurrió un error inesperado en el servidor." });
});

module.exports = app;
