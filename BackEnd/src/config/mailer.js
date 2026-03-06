const nodemailer = require("nodemailer");
const path = require("path");
const fs = require("fs");
const { emailInformeHTML } = require("../helpers/email");

function createTransporter() {
  const port = Number(process.env.EMAIL_PORT || 587);

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port,
    secure: false, // Gmail 587
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    debug: true, // Show debug output
    logger: true // Log information to console
  });
}

async function verifySMTP() {
  const transporter = createTransporter();
  return transporter.verify();
}

async function sendInformeListoEmail({ to, sif, numeroUnicoCaso }) {
  const transporter = createTransporter();
  const html = emailInformeHTML({ sif, numeroUnicoCaso });

  const logoPath = path.join(__dirname, "../assets/logo.png");
  const hasLogo = fs.existsSync(logoPath);

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject: `SISTEMA DE NOTIFICACIÓN - SECCION DE INFORMÁTICA FORENSE`,
    html,
  };

  // ✅ Solo adjunta si existe (para que NUNCA vuelva a crashear)
  if (hasLogo) {
    mailOptions.attachments = [
      {
        filename: "logo.png",
        path: logoPath,
        cid: "logo",
      },
    ];
  } else {
    console.log("⚠️ No existe logo.png en:", logoPath);
  }

  const info = await transporter.sendMail(mailOptions);
  console.log("✅ EMAIL ENVIADO:", info.messageId);
  return info;
}

module.exports = {
  verifySMTP,
  sendInformeListoEmail,
};
