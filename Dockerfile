# Imagen base: Node.js 22 sobre Debian (la misma que usa la profesora)
FROM node:22-bookworm-slim

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Primero solo package*.json: si no cambian las dependencias, Docker reutiliza esta capa
COPY package*.json ./
# onnxruntime-node en Linux intentaría descargar binarios de CUDA (GPU): no los necesitamos
ENV ONNXRUNTIME_NODE_INSTALL=skip
RUN npm ci --omit=dev

# Después el resto del código (incluida la carpeta modelo/ con el .onnx)
COPY . .

# Documenta el puerto en el que escucha el servicio
EXPOSE 3002

CMD ["node", "server.js"]
