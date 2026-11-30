FROM node:24-alpine

WORKDIR /app

# Copia primero los manifiestos para aprovechar la caché de capas de Docker
COPY package*.json ./

# Instalación determinística basda en package-lock.json
RUN npm ci

# Copiamos el código fuente y archivos de configuración (.sequelizerc, etc)
COPY . .

# Ejecuta con el usuario no-root incluído en la imagen oficial de Node
USER node

EXPOSE 8080

CMD ["node", "src/server.js"]