const PDFDocument = require("pdfkit");
const fs = require("fs");

const doc = new PDFDocument({ margin: 40, size: 'A4' });
doc.pipe(fs.createWriteStream("test_output.pdf"));

// Helper logic copied from pdfGenerator.js for testing
function drawTextToFit(text, x, y, maxWidth, initialFontSize = 9, fontName = 'Helvetica-Bold') {
    let currentFontSize = initialFontSize;
    doc.font(fontName).fontSize(currentFontSize);

    // Reducir fuente mientras el texto sea más ancho que el permitido y la fuente sea legible (> 5)
    while (doc.widthOfString(text) > maxWidth && currentFontSize > 5) {
        currentFontSize -= 0.5;
        doc.fontSize(currentFontSize);
    }

    let yOffset = 0;
    if (currentFontSize < initialFontSize) {
        yOffset = (initialFontSize - currentFontSize) / 2;
    }

    doc.text(text, x, y + yOffset, { width: maxWidth, lineBreak: false, ellipsis: false });

    // Debug box to see the limits
    doc.rect(x, y, maxWidth, 15).stroke();
    console.log(`Text: "${text.substring(0, 20)}..." | Size: ${currentFontSize} | Width: ${doc.widthOfString(text)} | Max: ${maxWidth}`);
}

// Test Cases
const startY = 50;

doc.fontSize(12).text("Prueba de Text Fitting", 50, 20);

// 1. Normal Text (Should fit at size 9)
drawTextToFit("Instituto Normal", 50, startY, 135, 9);
doc.text("Normal (Size 9)", 200, startY);

// 2. Long Text (Should shrink)
drawTextToFit("Fiscalía Regional Especializada en Delitos Relacionados con Drogas", 50, startY + 30, 135, 9);
doc.text("Largo (Should shrink)", 200, startY + 30);

// 3. Very Long Text (Should shrink to min)
drawTextToFit("Fiscalía Regional Especializada en Delitos Relacionados con Drogas y Crimen Organizado de Panamá Oeste", 50, startY + 60, 135, 9);
doc.text("Muy Largo (Min size)", 200, startY + 60);

// 4. Client Email Long
drawTextToFit("sayimar.barrera@procuraduria.gob.pa.very.long.domain.com", 50, startY + 90, 130, 8);
doc.text("Email Largo (Base 8)", 200, startY + 90);

doc.end();
console.log("PDF Created: test_output.pdf");
