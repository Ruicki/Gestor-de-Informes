# 📄 Sistema de Gestión de Informes

## 📌 Descripción
Este sistema permite gestionar informes de clientes y enviar notificaciones automáticas por correo cuando un informe es marcado como **listo**.

La aplicación se ejecuta mediante **Docker**, por lo que no requiere instalaciones técnicas adicionales.

---

## ✅ Requisitos
- Docker Desktop instalado  
  https://www.docker.com/products/docker-desktop/

---

## 📦 Contenido del paquete
Este paquete incluye:
- Backend de la aplicación
- Base de datos MongoDB
- Configuración de correo (SMTP)
- Docker Compose
- Archivo de variables de entorno `.env`

No es necesario modificar ningún archivo.

---

## 🚀 Iniciar el sistema

### 1️⃣ Abrir la carpeta del proyecto
Extraiga el archivo ZIP o RAR y abra la carpeta principal del proyecto.

### 2️⃣ Ejecutar el sistema
Abra una terminal dentro de la carpeta y ejecute:

```bash
docker compose up -d --build
