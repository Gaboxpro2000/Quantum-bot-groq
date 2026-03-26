FROM node:20-bullseye

# 1. Instalamos Chromium y las dependencias necesarias para Puppeteer
RUN apt-get update && apt-get install -y \
    chromium \
    fonts-ipafont-gothic fonts-wqy-zenhei fonts-thai-tlwg fonts-kacst fonts-freefont-ttf libxss1 \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# 2. Variables de entorno vitales para Puppeteer en Linux
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

# 3. Instalación de dependencias optimizada (Caché de capas)
COPY package*.json ./
RUN npm install

# 4. Copiamos el resto del código
COPY . .

# Comando para iniciar el bot
CMD ["node", "index.js"]