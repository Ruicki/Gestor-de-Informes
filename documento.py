from reportlab.lib.pagesizes import LETTER
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

def crear_guia_desarrollador(nombre_archivo):
    # 1. Configuramos el lienzo (Documento)
    doc = SimpleDocTemplate(nombre_archivo, pagesize=LETTER)
    styles = getSampleStyleSheet()
    elementos_pdf = []
    
    # 2. Creamos estilos personalizados y llamativos
    estilo_titulo = ParagraphStyle(
        'Titulo', parent=styles['Heading1'], fontSize=24, 
        textColor=colors.HexColor("#2E86C1"), alignment=1, spaceAfter=20
    )
    
    estilo_subtitulo = ParagraphStyle(
        'Subtitulo', parent=styles['Heading2'], fontSize=18, 
        textColor=colors.HexColor("#1D8348"), spaceBefore=15, spaceAfter=10
    )
    
    estilo_texto = ParagraphStyle(
        'Texto', parent=styles['Normal'], fontSize=12, leading=16, spaceAfter=10
    )

    # --- INICIO DEL CONTENIDO ---
    
    # Título Principal
    elementos_pdf.append(Paragraph("🚀 Guía de Supervivencia: Dominando el Stack MERN", estilo_titulo))
    elementos_pdf.append(Spacer(1, 12))

    # Introducción
    elementos_pdf.append(Paragraph(
        "¡Bienvenido al mundo del desarrollo real! Esta guía resume cómo funciona tu <b>Sistema de Gestión de Informes Forenses</b>.", 
        estilo_texto
    ))

    # Sección 1: Arquitectura
    elementos_pdf.append(Paragraph("🏗️ 1. La Gran Arquitectura", estilo_subtitulo))
    elementos_pdf.append(Paragraph("Tu app se divide en tres capas mágicas que trabajan en equipo:", estilo_texto))
    
    datos_tabla = [
        ["Capa", "Tecnología", "Misión"],
        ["Frontend", "React (Vite)", "La interfaz que el usuario toca."],
        ["Backend", "Node.js / Express", "El cerebro que procesa la lógica."],
        ["Database", "MongoDB", "El almacén donde guardamos los datos."]
    ]
    
    tabla = Table(datos_tabla, colWidths=[80, 120, 250])
    tabla.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#2E86C1")),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor("#EBF5FB")),
        ('GRID', (0, 0), (-1, -1), 1, colors.white)
    ]))
    elementos_pdf.append(tabla)

    # Sección 2: Carpetas
    elementos_pdf.append(Paragraph("📂 2. El Mapa del Tesoro (Estructura)", estilo_subtitulo))
    elementos_pdf.append(Paragraph("• <b>/models</b>: Define la forma de tus datos.", estilo_texto))
    elementos_pdf.append(Paragraph("• <b>/controllers</b>: Contiene la lógica (quién envía correos, quién crea el PDF).", estilo_texto))
    elementos_pdf.append(Paragraph("• <b>/routes</b>: Los caminos que conectan el Front con el Back.", estilo_texto))

    # Sección 3: Reglas de Oro
    elementos_pdf.append(Paragraph("⚙️ 3. Reglas de Oro del Proyecto", estilo_subtitulo))
    elementos_pdf.append(Paragraph("1. <b>Automatización:</b> El prefijo 'SIF-PA-' se añade solo, ¡no lo escribas!", estilo_texto))
    elementos_pdf.append(Paragraph("2. <b>Institución:</b> Pertenece al informe. Un mismo cliente puede venir de diferentes fiscalías.", estilo_texto))
    elementos_pdf.append(Paragraph("3. <b>Sincronización:</b> La hora se ajusta a Panamá justo antes de enviar el correo.", estilo_texto))

    # Cierre
    elementos_pdf.append(Spacer(1, 40))
    elementos_pdf.append(Paragraph("<i>'El código es como un chiste: si tienes que explicarlo, es malo. ¡Sigue construyendo!'</i>", estilo_texto))

    # Generamos el archivo
    doc.build(elementos_pdf)
    print(f"Documento '{nombre_archivo}' creado con éxito.")

# Ejecución
crear_guia_desarrollador("Guia_Supervivencia_MERN.pdf")