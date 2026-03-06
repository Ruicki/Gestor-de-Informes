# ===== 1) Build del FrontEnd (Vite) =====
FROM node:20-alpine AS frontend_builder
WORKDIR /app/FrontEnd

COPY FrontEnd/package*.json ./
RUN npm ci

COPY FrontEnd/ ./
RUN npm run build

# ===== 2) BackEnd + copiar dist a /public =====
FROM node:20-alpine
WORKDIR /app/BackEnd

COPY BackEnd/package*.json ./
RUN npm ci --omit=dev

COPY BackEnd/ ./

# Copiar el build de Vite al public del backend
COPY --from=frontend_builder /app/FrontEnd/dist ./public

EXPOSE 4000
CMD ["node", "src/server.js"]
