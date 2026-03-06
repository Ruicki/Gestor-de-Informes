# 💻 Developer Guide - Proyecto Informes

## 🏗️ Architecture Overview

The project is a monolithic web application using the **MERN Stack** (MongoDB, Express, React, Node.js).

### Tech Stack
*   **Frontend**: React (Vite), CSS Modules/Vanilla CSS, React Router.
*   **Backend**: Node.js, Express.
*   **Database**: MongoDB (Mongoose ODM).
*   **PDF Generation**: `pdfkit`.
*   **Email**: `nodemailer`.

---

## 📂 Project Structure

```
/
├── BackEnd/
│   ├── src/
│   │   ├── config/       # DB & Mailer configuration
│   │   ├── controllers/  # Business logic (Clientes, Informes)
│   │   ├── helpers/      # Utilities (PDF Generator, Email templates)
│   │   ├── models/       # Mongoose Schemas (Cliente, Informe)
│   │   ├── routes/       # Express routes
│   │   └── index.js      # Entry point
│   └── ...
├── FrontEnd/
│   ├── src/
│   │   ├── components/   # Reusable UI (Modal, etc.)
│   │   ├── pages/        # Main views (PanelAdmin, Clientes, Informes)
│   │   ├── api.js        # API Client layer
│   │   └── App.jsx       # Main Router
│   └── ...
└── ...
```

---

## 🔑 Key Features & Logic

### 1. Data Models
*   **`Cliente`**: `nombre`, `email`, `telefono`. (Removed `institucion` from here in Jan 2026 update).
*   **`Informe`**: `numeroUnicoCaso`, `numeroInternoCaso` (SIF), `institucion`, `cliente` (Ref), `estado` (pendiente/listo).

### 2. PDF Generation (`pdfGenerator.js`)
*   Uses `pdfkit`.
*   Receives an `informe` object populated with `cliente`.
*   **Logic**:
    *   **Prefix**: Appends `SIF-PA-` to `numeroInternoCaso`.
    *   **Institution**: Reads strictly from `informe.institucion`.
    *   **Phone**: Reads from `informe.cliente.telefono`.

### 3. Email System (`mailer.js`)
*   Triggered when an admin clicks "Enviar" in `PanelAdmin`.
*   Sends an HTML email to the client using `nodemailer`.
*   **Sync**: The controller updates `fechaInforme` and `horaInforme` to `America/Panama` time immediately before sending.

---

## 🚀 Setup for Development

1.  **Prerequisites**: Node.js, MongoDB instance (local or Atlas).
2.  **Environment Variables** (`BackEnd/.env`):
    ```env
    PORT=4000
    MONGO_URI=mongodb://localhost:27017/informes
    EMAIL_HOST=smtp.gmail.com
    EMAIL_USER=your@email.com
    EMAIL_PASS=your_app_password
    ```
3.  **Run Backend**:
    ```bash
    cd BackEnd
    npm install
    npm run dev
    ```
4.  **Run Frontend**:
    ```bash
    cd FrontEnd
    npm install
    npm run dev
    ```

---

## ⚠️ Known Behaviors / Business Rules
*   **Institution Field**: It is **Report-scoped**. This means if a Client belongs to "Fiscalía A" today but requests a case for "Fiscalía B" tomorrow, the institution is linked to the specific Case/Report, not the Client profile.
*   **SIF Prefix**: The database stores only the number (e.g., `123`). The prefix `SIF-PA-` is purely visual (added in Frontend and PDF).
