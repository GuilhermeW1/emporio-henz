# Imagem base oficial Node.js 20 baseada em Debian Slim (garante compatibilidade total com o Prisma)
FROM node:20-slim

# Instalação do openssl (necessário para o query engine do Prisma)
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*

# Diretório de trabalho na imagem
WORKDIR /app

# Copia os arquivos de definição de pacotes
COPY package*.json ./

# Instala todas as dependências (incluindo o CLI do Prisma em devDependencies)
RUN npm install

# Copia a pasta do Prisma (schema, migrations e seed)
COPY prisma ./prisma

# Gera o client do Prisma compatível com o ambiente Linux
RUN npx prisma generate

# Copia o restante do código do backend
COPY . .

# Expõe a porta interna da API
EXPOSE 3001

# Comando de inicialização:
# 1. Aplica as migrações no PostgreSQL (prisma migrate deploy)
# 2. Executa o seed inicial de admin de forma idempotente (node prisma/seed.js)
# 3. Inicia o servidor Express (node index.js)
CMD ["sh", "-c", "npx prisma migrate deploy && node prisma/seed.js && node index.js"]
