const PDFDocument = require("pdfkit");

function buildPDF(dataCallback, endCallback, informe, extraData = {}) {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    doc.on("data", dataCallback);
    doc.on("end", endCallback);

    // Destructuring con valores por defecto (fallback a lo que había antes si falta algo)
    // Extraer datos del objeto informe (persistente)
    // Si algún campo no existe en DB, usar defaults.
    const laboratorio = informe.laboratorio || "Informática Forense";
    const nombreAtiende = informe.nombreAtiende || "Brandon Brias";

    // Fechas: Si hay fecha guardada usarla, sino fecha actual
    const fecha = informe.fechaInforme || new Date().toLocaleDateString('es-PA');
    const hora = informe.horaInforme || new Date().toLocaleTimeString('es-PA');

    const tipoComunicacion = informe.tipoComunicacion || "correo";
    const otroComunicacion = informe.otroComunicacion || "";

    // Cliente (Populado)
    const clienteNombre = informe.cliente?.nombre || "Sin Cliente";
    const clienteTelefono = informe.cliente?.telefono || ""; // Nuevo campo en Cliente
    const clienteEmail = informe.cliente?.email || "";
    // Institución ahora vive en el INFORME, no en el cliente
    // Institución: Prioridad al del informe, fallback al del cliente
    // Usamos trim() para evitar que espacios vacíos
    const iInst = (informe.institucion || "").trim();
    // const cInst = (informe.cliente?.institucion || "").trim(); // REMOVIDO POR CAMBIO DE REQUERIMIENTOS
    const clienteInstitucion = iInst || "";

    // Expediente
    const nuc = informe.numeroUnicoCaso || "";
    // Agregar prefijo "SIF-PA-" si existe número interno
    const rawSif = informe.numeroInternoCaso || "";
    const sif = rawSif ? `SIF-PA-${rawSif}` : "";

    const parteProceso = informe.parteProceso || "Fase Final / Entrega de Resultados";
    const proposito = informe.proposito || "Se notifica al cliente que las pericias solicitadas han sido completadas y el Informe Pericial correspondiente se encuentra listo para su retiro o entrega oficial.";

    // Acuerdos + Observaciones
    // Si hay observaciones, las concatenamos a los acuerdos o las mostramos aparte. 
    // El diseño original tiene campo "Acuerdos". 
    // Podemos sumar observaciones al final de acuerdos si se prefiere, o dejar el default.
    // El usuario pidió guardar "observaciones". En el PDF actual solo hay "Acuerdos/instrucciones".
    // Vamos a concatenar si existe observaciones:
    let acuerdos = informe.acuerdos || "El cliente ha sido notificado vía correo electrónico. Se deja constancia de la digitalización de esta comunicación.";
    if (informe.observaciones) {
        acuerdos += `\n\nObservaciones: ${informe.observaciones}`;
    }

    // --- 1. ENCABEZADO (TABLA HECHA A MANO) ---
    const startY = 40;
    const col1 = 40;
    const col2 = 140;
    const col3 = 450;
    const endX = 550;
    const headerHeight = 85; // Aumentado a 85 para más aire

    // Cuadro Principal Header
    doc.rect(col1, startY, endX - col1, headerHeight).stroke();

    // Líneas verticales header
    doc.moveTo(col2, startY).lineTo(col2, startY + headerHeight).stroke(); // Separador Logo
    doc.moveTo(col3, startY).lineTo(col3, startY + headerHeight).stroke(); // Separador Código

    // Líneas horizontales header lado derecho
    doc.moveTo(col3, startY + 20).lineTo(endX, startY + 20).stroke();
    doc.moveTo(col3, startY + 35).lineTo(endX, startY + 35).stroke();
    doc.moveTo(col3, startY + 50).lineTo(endX, startY + 50).stroke();

    // Texto Header Central
    doc.fontSize(10).font('Helvetica-Bold')
        .text("INSTITUTO DE MEDICINA LEGAL", col2, startY + 15, { width: col3 - col2, align: 'center' })
        .text("Y CIENCIAS FORENSES", col2, startY + 27, { width: col3 - col2, align: 'center' })
        .text("GESTIÓN DE CALIDAD", col2, startY + 39, { width: col3 - col2, align: 'center' });

    doc.fontSize(11).fillColor('#2c3e50')
        .text("COMUNICACIÓN CON EL CLIENTE O", col2, startY + 58, { width: col3 - col2, align: 'center' })
        .text("SU REPRESENTANTE", col2, startY + 70, { width: col3 - col2, align: 'center' });

    // Texto Header Derecho
    doc.fillColor('black').fontSize(9);
    doc.text("FM-GC-25", col3 + 5, startY + 6);

    doc.fontSize(8);
    doc.text("Versión", col3 + 5, startY + 23); doc.text("02", 500, startY + 23);
    doc.text("Vigencia", col3 + 5, startY + 38); doc.text("20/10/2020", 500, startY + 38);
    doc.text("Página", col3 + 5, startY + 53); doc.text("1 de 1", 500, startY + 53);

    // Logo (Simulado texto por ahora si no hay img)
    doc.fontSize(8).text("IMELCF", col1 + 5, startY + 35, { width: 90, align: 'center' });

    let y = startY + headerHeight + 10; // Espacio después del header

    // --- 2. DATOS GENERALES ---
    doc.fontSize(10).font('Helvetica-Bold').fillColor('white')
        .rect(col1, y, endX - col1, 15).fillAndStroke("#404040", "#000000"); // Fondo gris oscuro título
    doc.fillColor('white').text("1.   Datos generales:", col1 + 5, y + 3);

    y += 15;

    // Fila 1: Laboratorio
    doc.fillColor('black').rect(col1, y, endX - col1, 15).stroke();
    doc.font('Helvetica').fontSize(9).text("Laboratorio o área", col1 + 5, y + 3);
    doc.font('Helvetica-Bold').text(laboratorio, col1 + 150, y + 3, { width: 350, ellipsis: true });

    y += 15;

    // Fila 2: Quien atiende + Firma
    doc.rect(col1, y, endX - col1, 15).stroke();
    doc.font('Helvetica').text("Nombre de quien atiende", col1 + 5, y + 3);
    doc.font('Helvetica-Bold').text(nombreAtiende, col1 + 150, y + 3, { width: 190, ellipsis: true });

    doc.moveTo(col1 + 350, y).lineTo(col1 + 350, y + 15).stroke(); // Separador Firma
    doc.font('Helvetica').text("Firma", col1 + 355, y + 3);

    y += 15;

    // Fila 3: Fecha - Hora
    doc.rect(col1, y, endX - col1, 15).stroke();
    doc.text("Fecha", col1 + 5, y + 3);
    doc.font('Helvetica-Bold').text(fecha, col1 + 150, y + 3, { width: 140, ellipsis: true });

    doc.moveTo(col1 + 300, y).lineTo(col1 + 300, y + 15).stroke(); // Separador Hora
    doc.font('Helvetica').text("Hora", col1 + 305, y + 3);
    doc.font('Helvetica-Bold').text(hora, col1 + 400, y + 3, { width: 100, ellipsis: true });

    y += 15;

    // Fila 4: Tipo Comunicación (Complex grid)
    doc.rect(col1, y, endX - col1, 30).stroke(); // Caja grande
    doc.text("Tipo de Comunicación", col1 + 5, y + 10);

    // Subdivisiones internas
    doc.moveTo(col1 + 140, y).lineTo(col1 + 140, y + 30).stroke(); // Linea vertical separando titulo

    // Logic for Checkboxes (X mark)
    const isLlamada = tipoComunicacion === "llamada";
    const isPresencial = tipoComunicacion === "presencial";
    const isCorreo = tipoComunicacion === "correo";
    const isOtro = tipoComunicacion === "otro";

    // Llamada (Comprimido a izquierda)
    doc.font('Helvetica').text("Llamada telefónica", col1 + 145, y + 5);
    doc.rect(col1 + 230, y + 3, 10, 10).fillAndStroke(isLlamada ? "black" : "white", "black");

    // Presencial (Movido izquierda)
    doc.fillColor('black').text("Presencial", col1 + 250, y + 5);
    doc.rect(col1 + 310, y + 3, 10, 10).fillAndStroke(isPresencial ? "black" : "white", "black");

    // Correo (Más espacio para etiqueta)
    doc.fillColor('black').text("Correo electrónico", col1 + 330, y + 5);
    doc.rect(col1 + 420, y + 3, 10, 10).fillAndStroke(isCorreo ? "black" : "white", "black");

    // Linea horizontal interna para "Otro"
    doc.moveTo(col1 + 140, y + 18).lineTo(endX, y + 18).stroke();
    doc.fillColor('black').text("Otro", col1 + 145, y + 20);

    // Checkbox Otro
    if (isOtro || otroComunicacion) {
        doc.font('Helvetica-Bold').text(otroComunicacion, col1 + 200, y + 20, { width: 300, ellipsis: true });
    }

    y += 35; // Espacio

    // --- 3. DATOS DEL CLIENTE ---
    doc.fontSize(10).font('Helvetica-Bold')
        .rect(col1, y, endX - col1, 15).fillAndStroke("#404040", "#000000");
    doc.fillColor('white').text("2.   Datos del Cliente:", col1 + 5, y + 3);

    y += 15;

    // Fila 1: Nombre - Telefono
    doc.fillColor('black').rect(col1, y, endX - col1, 15).stroke();
    doc.font('Helvetica').fontSize(9).text("Nombre y puesto", col1 + 5, y + 3);
    doc.font('Helvetica-Bold').text(clienteNombre, col1 + 145, y + 3, { width: 250, ellipsis: true });

    doc.moveTo(col3 - 50, y).lineTo(col3 - 50, y + 15).stroke(); // Separador Telefono
    doc.font('Helvetica').text("Teléfono", col3 - 45, y + 3);
    doc.font('Helvetica-Bold').text(clienteTelefono, col3 + 5, y + 3, { width: 90, ellipsis: true });

    y += 15;

    // Helper para ajustar texto
    function drawTextToFit(text, x, y, maxWidth, boxHeight, initialFontSize = 9, fontName = 'Helvetica-Bold') {
        let currentFontSize = initialFontSize;
        doc.font(fontName).fontSize(currentFontSize);

        // Reducir fuente mientras el texto sea más ancho que el permitido y la fuente sea legible (> 6.5)
        // User request: "haslo hasta un momento" -> Don't shrink to microscopic logic.
        while (doc.widthOfString(text) > maxWidth && currentFontSize > 6.5) {
            currentFontSize -= 0.5;
            doc.fontSize(currentFontSize);
        }

        // Centrar verticalmente en la caja
        // boxHeight es la altura de la fila (ej. 25)
        const textHeight = doc.currentLineHeight();
        const yOffset = (boxHeight - textHeight) / 2;

        doc.text(text, x, y + yOffset, { width: maxWidth, lineBreak: false, ellipsis: false });
    }

    // Fila 2: Institución - Correo (REDISTRIBUCION DE ESPACIO + MAYOR ALTURA)
    // User request: "dale mas tamaño" -> Aumentamos altura a 25.
    const rowHeight = 25;
    doc.rect(col1, y, endX - col1, rowHeight).stroke();

    // Label Institución (Reducimos ancho para dar espacio al valor)
    // Centramos verticalmente el label también
    const labelInstWidth = 85;
    const labelInstYOffset = (rowHeight - 9) / 2; // aprox font size 9
    doc.font('Helvetica').fontSize(9).text("Institución", col1 + 5, y + labelInstYOffset);

    // Separador Label / Valor Institución
    const instValStart = col1 + labelInstWidth;
    doc.moveTo(instValStart, y).lineTo(instValStart, y + rowHeight).stroke();

    // Valor Institución
    // Expandimos hasta x = col1 + 300. (Ancho disponible: 300 - 85 = 215px)
    const instValEnd = col1 + 300;
    const instMaxWidth = instValEnd - instValStart - 5;

    doc.fillColor('black');
    // User request: "centra mas el texto" -> Ya lo hacemos con yOffset en drawTextToFit
    drawTextToFit(clienteInstitucion, instValStart + 3, y, instMaxWidth, rowHeight, 9);

    // DEBUG MOSTRAR SI ESTA VACIO
    if (!clienteInstitucion) {
        doc.fontSize(6).fillColor('red').text("(VACIO)", instValStart + 5, y + 10);
    }

    // Línea separadora Institución / Bloque Correo
    doc.moveTo(instValEnd, y).lineTo(instValEnd, y + rowHeight).stroke();

    // Label Correo
    // Inicio: instValEnd (col1 + 300)
    // Fin: col1 + 380 (Ancho 80)
    const mailLabelEnd = col1 + 380;

    // Wrap "Correo electrónico"
    doc.font('Helvetica').fontSize(9).text("Correo electrónico", instValEnd + 5, y + 6, { width: 75, align: 'left' });

    // Línea separadora Label Correo / Valor Correo
    doc.moveTo(mailLabelEnd, y).lineTo(mailLabelEnd, y + rowHeight).stroke();

    // Valor Correo
    // Inicio: mailLabelEnd (col1 + 380)
    // Fin: endX (col1 + 510) -> Ancho 130
    const mailMaxWidth = endX - mailLabelEnd - 5;

    drawTextToFit(clienteEmail, mailLabelEnd + 3, y, mailMaxWidth, rowHeight, 9);

    y += rowHeight + 5; // Salto de fila + espacio extra

    // --- 4. DATOS DEL EXPEDIENTE ---
    doc.fontSize(10).font('Helvetica-Bold')
        .rect(col1, y, endX - col1, 15).fillAndStroke("#404040", "#000000");
    doc.fillColor('white').text("3.   Datos del Expediente del caso:", col1 + 5, y + 3);

    y += 15;
    y += 15;
    doc.fillColor('black').rect(col1, y, endX - col1, 20).stroke();

    // NUC (Izquierda) - Reducimos ancho para dar espacio al SIF
    // Separador movido de (col3-80=370) a (col3-150=300)
    // Ancho total disponible: 550 - 40 = 510.
    // Separador en 300. Izq: 260px. Der: 250px.

    doc.font('Helvetica').fontSize(9).text("Número Único de Caso (NUC)", col1 + 5, y + 6);
    doc.font('Helvetica-Bold').text(nuc, col1 + 145, y + 6, { width: 110, ellipsis: true });

    const separatorX = 300; // col1 (40) + 260
    doc.moveTo(separatorX, y).lineTo(separatorX, y + 20).stroke();

    // SIF (Derecha) - Ahora tiene más espacio
    doc.font('Helvetica').text("No. Interno del Caso", separatorX + 5, y + 6);
    // Label ocupa ~100px. Value empieza en separatorX + 110 = 410.
    // Espacio hasta 550 = 140px.
    doc.font('Helvetica-Bold').text(sif, separatorX + 110, y + 6, { width: 135, ellipsis: true });

    y += 25;

    // --- 5. PARTE DEL PROCESO ---
    doc.fontSize(10).font('Helvetica-Bold')
        .rect(col1, y, endX - col1, 15).fillAndStroke("#404040", "#000000");
    doc.fillColor('white').text("4.   Parte del proceso en que se encuentra la comunicación:", col1 + 5, y + 3);

    y += 15;
    doc.fillColor('black').rect(col1, y, endX - col1, 20).stroke();
    doc.font('Helvetica-Bold').text(parteProceso, col1 + 5, y + 6);

    y += 25;

    // --- 6. PROPOSITO ---
    doc.fontSize(10).font('Helvetica-Bold')
        .rect(col1, y, endX - col1, 15).fillAndStroke("#404040", "#000000");
    doc.fillColor('white').text("5.   Propósito de la comunicación:", col1 + 5, y + 3);

    y += 15;
    doc.fillColor('black').rect(col1, y, endX - col1, 80).stroke();
    doc.font('Helvetica').fontSize(10).text(proposito, col1 + 5, y + 5, { width: endX - col1 - 10 });

    y += 85;

    // --- 7. ACUERDOS ---
    doc.fontSize(10).font('Helvetica-Bold')
        .rect(col1, y, endX - col1, 15).fillAndStroke("#404040", "#000000");
    doc.fillColor('white').text("6.   Acuerdos/instrucciones adicionales:", col1 + 5, y + 3);

    y += 15;
    doc.fillColor('black').rect(col1, y, endX - col1, 80).stroke();
    doc.font('Helvetica').fontSize(10).text(acuerdos, col1 + 5, y + 5, { width: endX - col1 - 10 });

    y += 90;

    // Footer Instructions
    doc.fontSize(8).fillColor('blue')
        .text("Instrucciones de llenado: colocar (✓) en la opción elegida en el punto relacionado a tipo de comunicación.", col1, y);
    doc.text("NUC: Número Único de Caso", col1, y + 10);

    doc.end();
}

module.exports = { buildPDF };
