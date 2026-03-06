function emailInformeHTML({ sif, numeroUnicoCaso }) {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#2a294a;">
  <!-- Fondo -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0"
         style="background:linear-gradient(90deg,#2f2b54,#6bb7e6);">
    <tr>
      <td align="center" style="padding:30px 12px;">

        <!-- Contenedor -->
        <table width="640" cellpadding="0" cellspacing="0" border="0"
               style="width:100%;max-width:640px;">
          <tr>
            <td>

              <!-- Tarjeta -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0"
                     style="
                       background:#ffffff;
                       border-radius:22px;
                       border:1px solid rgba(0,0,0,0.06);
                       box-shadow:0 10px 30px rgba(0,0,0,0.18);
                       font-family:Arial,Helvetica,sans-serif;
                     ">
                <tr>
                  <td style="padding:22px 26px 24px 26px;">

                    <!-- Logo -->
                    <div style="text-align:center;">
                      <img src="cid:logo" width="120" alt="Logo"
                           style="display:inline-block;border:0;height:auto;" />
                    </div>

                    <div style="height:20px;"></div>

                    <!-- Título -->
                    <div style="font-size:22px;font-weight:800;color:#0f172a;text-align:center;">
                      NOTIFICACIÓN
                    </div>

                    <div style="height:20px;"></div>

                    <!-- Texto -->
                    <div style="font-size:20px;line-height:1.5;color:#334155;text-align:center;">
                      Se le comunica que el informe pericial se encuentra <strong>DISPONIBLE</strong>.
                    </div>

                    <div style="height:18px;"></div>

                    <!-- Campos -->
                    <table cellpadding="0" cellspacing="0" border="0" align="center">
                      <tr>
                        <td style="
                          background:#f1f5f9;
                          color:#334155;
                          padding:8px 16px;
                          border-radius:8px;
                          font-size:20px;
                          font-weight:700;
                          border: 1px solid #cbd5e1;
                        ">
                          ${sif ?? "—"}
                        </td>

                        <td style="width:12px;"></td>

                        <td style="
                          background:#f1f5f9;
                          color:#334155;
                          padding:8px 16px;
                          border-radius:8px;
                          font-size:20px;
                          font-weight:700;
                          border: 1px solid #cbd5e1;
                        ">
                          CASO: ${numeroUnicoCaso ?? "—"}
                        </td>
                      </tr>
                    </table>

                    <div style="height:18px;"></div>

                    <!-- Línea -->
                    <div style="height:1px;background:#cbd5e1;"></div>

                    <div style="height:12px;"></div>

                    <!-- Firma -->
                    <div style="font-size:14px;color:#475569;text-align:center;">
                      Att. Sección de Informática Forense
                    </div>

                  </td>
                </tr>
              </table>

              <!-- Footer -->
              <div style="
                margin-top:12px;
                font-family:Arial,Helvetica,sans-serif;
                font-size:22px;
                color:rgba(255,255,255,0.85);
                text-align:center;
              ">
                Notificación automática — no responder este correo.
              </div>

            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
}

module.exports = { emailInformeHTML };
