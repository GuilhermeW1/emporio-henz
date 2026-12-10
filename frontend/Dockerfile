# ------------------------------------------------------------------------------
# Estágio 1: Build da aplicação React com Vite
# ------------------------------------------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Copia os arquivos de pacotes
COPY package*.json ./

# Instala todas as dependências necessárias para o build
RUN npm install

# Copia o código-fonte do frontend
COPY . .

# Define VITE_API_URL padrão como relativo para usar o proxy reverso do Nginx
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

# Compila o projeto React gerando os arquivos estáticos na pasta dist/
RUN npm run build

# ------------------------------------------------------------------------------
# Estágio 2: Servidor Web ultraleve para produção com Nginx
# ------------------------------------------------------------------------------
FROM nginx:alpine

# Limpa a página padrão do Nginx
RUN rm -rf /usr/share/nginx/html/*

# Copia os arquivos estáticos compilados no estágio anterior
COPY --from=builder /app/dist /usr/share/nginx/html

# Copia a configuração personalizada do Nginx com SPA fallback e Proxy Reverso
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expõe a porta 80
EXPOSE 80

# Inicia o servidor Nginx em primeiro plano
CMD ["nginx", "-g", "daemon off;"]
