# 📘 Manual de Usuario - Sistema de Gestión de Informes Forenses

Este documento explica paso a paso qué es el proyecto, cómo funciona y cómo utilizarlo correctamente.

## 🌟 ¿Qué es este sistema?
Es una aplicación web diseñada para la **Sección de Informática Forense** que permite gestionar de manera eficiente:
1.  **Clientes**: Registrar solicitantes y sus datos de contacto.
2.  **Informes**: Crear actas/informes de casos forenses.
3.  **Notificaciones**: Enviar correos automáticos cuando los informes están listos.
4.  **Generación de PDF**: Crear actas oficiales en formato PDF listas para descargar.

---

## 🚀 Flujo de Trabajo Paso a Paso

### 1. Gestión de Clientes (`/clientes`)
Antes de crear un informe, necesitas tener un cliente registrado.
*   **Ver Clientes**: Muestra una lista de todos los clientes registrados con su correo y teléfono.
*   **Crear Cliente**: Botón "Nuevo Cliente". Pide Nombre, Email y Teléfono.
*   **Editar**: Clic en el lápiz para corregir datos.

### 2. Creación de Informes (`/informes`)
Aquí es donde registras los casos que ingresan al laboratorio.
*   **Nuevo Informe**: Botón "Nuevo Informe".
*   **Campos Importantes**:
    *   **NUC**: Número Único de Caso (Identificador oficial del MP).
    *   **SIF / No. Interno**: Número interno del laboratorio (Ej: `2024-005`). *El sistema le agregará "SIF-PA-" automáticamente*.
    *   **Institución**: Entidad que solicita el informe (Ej: "Fiscalía", "DIJ"). *Este campo es crucial para el PDF*.
    *   **Cliente**: Seleccionas uno de los clientes creados en el paso 1.

### 3. Administración de Informes (`/panel-admin`)
Es el panel principal donde trabajas con los informes creados.
*   **Editar y Completar**: Si un informe está "Pendiente", puedes editarlo para agregar los detalles finales (Propósito, Conclusiones/Acuerdos, etc.).
*   **Guardar Institución**: Asegúrate de que el campo "Institución" esté lleno antes de generar el PDF.

### 4. Entrega y Notificación
Cuando el trabajo está terminado:
1.  **Enviar Correo**: En el panel, haz clic en el botón azul "Enviar".
    *   Esto enviará un correo al cliente notificando que su informe está listo.
    *   El asunto incluirá el número de caso (con prefijo SIF-PA).
    *   Cambia el estado del informe a "Entregado/Listo".
    *   **Sincronización**: La fecha y hora interna del informe se actualizan al momento exacto en que presionas "Enviar".

### 5. Generar Acta en PDF
Una vez que el informe está "Listo" (Entregado):
*   Aparecerá un botón **PDF** (color rosa).
*   Al darle clic, se descarga un documento formal con:
    *   Logo de la institución.
    *   Datos del Caso y del Cliente (incluyendo Teléfono e Institución).
    *   Detalles del proceso y acuerdos.
    *   Firmas y fechas.

---

## 🛠️ Notas Importantes
*   **Prefijos Automáticos**: No necesitas escribir "SIF-PA-" manualmente. Solo escribe el número (ej: `456`) y el sistema agrega el resto.
*   **Institución**: Este dato pertenece al **Informe**, no al cliente. Debes especificarlo al crear el caso, ya que un mismo cliente (ej: un Fiscal) podría solicitar casos desde diferentes fiscalías o departamentos.
