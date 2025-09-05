FROM node:latest

# Instalar Azurite globalmente
RUN npm install -g azurite

# Crear directorio para los datos de Azurite
RUN mkdir -p /storage/azurite

# Exponer los puertos de Azurite [10000: Blob service, 10001: Queue service, 10002: Table service]
EXPOSE 10000 10001 10002