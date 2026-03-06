# 📜 ¿Qué es Morgan y el Logging HTTP?

## 🤔 ¿Qué es el "Logging"?
Imagina que tienes una tienda y llevas un cuaderno donde anotas cada vez que alguien entra, qué pidió y si se le pudo vender o no.
En programación, **Logging** es ese "cuaderno". Es el proceso de registrar eventos que suceden en tu servidor.

## 🚀 ¿Qué es Morgan?
**Morgan** es una herramienta (librería) estándar para Node.js que hace esto automáticamente por ti.
Cada vez que tu Frontend (la App) le pide algo al Backend (el Servidor), Morgan escribe una línea en la consola (terminal) con los detalles.

## 📝 ¿Qué información me dará?
Cuando implementemos Morgan, verás líneas como esta en tu terminal:

`GET /api/clientes 200 45.234 ms - 150`

Esto significa:
1.  **GET**: El tipo de petición (pedir datos).
2.  ** /api/clientes**: Qué ruta se pidió.
3.  **200**: El "Código de Estado" (200 significa "¡Todo bien!").
    *   *Si fuera 400 o 500, ¡sabrás al instante que hubo un error!*
4.  **45.234 ms**: Cuánto tardó el servidor en responder (ideal para detectar lentitud).
5.  **150**: Cuántos bytes se enviaron.

## 💎 Beneficios
1.  **Depuración Rápida**: Si algo falla, mirarás la consola y sabrás exactamente qué petición falló y por qué (código de error).
2.  **Monitoreo**: Puedes ver si alguien está intentando acceder a rutas que no existen.
3.  **Rendimiento**: Puedes ver si alguna petición está tardando demasiado tiempo.
