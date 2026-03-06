require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");
const { verifySMTP } = require("./config/mailer");

const PORT = process.env.PORT || 4000;

// Inicializamos base de datos y luego el servidor
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB conectado");
    
    app.listen(PORT, async () => {
      console.log(`🚀 Servidor corriendo en el puerto ${PORT}`);

      try {
        await verifySMTP();
        console.log("✅ SMTP listo (Nodemailer)");
      } catch (err) {
        console.log("❌ Error de SMTP:", err?.message || err);
      }
    });
  })
  .catch((err) => {
    console.error("❌ Error conectando a MongoDB:", err);
    process.exit(1); 
  });
