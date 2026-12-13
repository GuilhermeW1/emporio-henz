# Como Subir o Sistema em uma Nova VM (Docker + Nginx + HTTPS)

Este documento explica como clonar, configurar e subir este projeto do zero em uma nova Máquina Virtual (VM Linux/Ubuntu), seja para acesso direto por **IP** ou por **Domínio próprio com HTTPS (SSL)**.

---

## 1. Visão Geral da Arquitetura

O projeto é orquestrado pelo `docker-compose.yml` e sobe **3 containers** isolados na rede interna `catalogo_net`:

- **`db` (Container: `emporio_db`)**
  - **Tecnologia:** PostgreSQL 16 (`postgres:16-alpine`)
  - **Função:** Banco de dados relacional com persistência no volume `postgres_data`.

- **`backend` (Container: `emporio_backend`)**
  - **Tecnologia:** Node.js 20 + Express + Prisma ORM
  - **Função:** API REST na porta `3001`. Ao iniciar, aplica as migrations (`prisma migrate deploy`) e executa o `prisma/seed.js`.

- **`frontend` (Container: `emporio_frontend`)**
  - **Tecnologia:** React + Vite + Nginx Alpine
  - **Função:** Build estático servido pelo Nginx na porta interna `80`, com proxy reverso para `/api/`, `/uploads/` e `/health`.

---

## 2. Pré-requisitos na Nova VM

Na VM Linux (recomendado Ubuntu 22.04+ / 24.04+ / 26.04), garanta que estejam instalados:

- **Git**
- **Docker Engine** e **Docker Compose** (`docker compose`)
- **Portas liberadas no firewall/provedor:**
  - `22` (SSH)
  - `80` (HTTP)
  - `443` (HTTPS, caso vá configurar domínio com certificado SSL)

---

## 3. Passo a Passo para Subir o Projeto (Acesso por IP)

### 3.1. Clonar o repositório
Conecte na VM via SSH e clone o projeto:

```bash
git clone https://github.com/GuilhermeW1/emporio-henz.git ~/projeto
cd ~/projeto
```
---

### 3.2. Criando e configurando o arquivo `.env`
O Docker Compose lê um **único arquivo `.env` na raiz do projeto**. Crie-o a partir do modelo:

```bash
cp .env.example .env
nano .env
```

Ajuste as variáveis conforme o novo ambiente:

```env
# 1. Banco de Dados PostgreSQL
DB_USER=emporio_user
DB_PASSWORD=DEFINA_UMA_SENHA_FORTE_AQUI
DB_NAME=emporio_henz
DB_PORT=5432

# 2. Backend (API Express + Prisma)
BACKEND_PORT=3001
ORIGEM_DO_FRONTEND=http://IP_DA_NOVA_VM
JWT_SECRET=DEFINA_UMA_CHAVE_SECRETA_LONGA_AQUI

# Credenciais do Administrador Inicial (usadas pelo prisma/seed.js)
ADMIN_EMAIL=admin@exemplo.com
ADMIN_PASSWORD=DEFINA_UMA_SENHA_ADMIN_FORTE

# 3. Frontend (Nginx)
FRONTEND_PORT=80
```

> **MUITO IMPORTANTE:**
> - Nunca envie o arquivo `.env` para o GitHub (ele já é bloqueado pelo `.gitignore`).
> **importante:**
> - Altere `DB_PASSWORD`, `ADMIN_PASSWORD` e `JWT_SECRET` para valores fortes e exclusivos da sua VM.
> - Se quiser personalizar a URL base usada pelo `seed.js` nas imagens iniciais das categorias, você também pode definir `APP_URL=http://IP_DA_NOVA_VM` (ou `https://seu-dominio.com`).

Salve no `nano` com **`Ctrl + O`**, **`Enter`** e saia com **`Ctrl + X`**.

---

### 3.3. Construir e iniciar os containers (docker)
Na raiz do projeto (`~/projeto`), execute:

```bash
sudo docker compose up -d --build
```

Verifique se todos os containers iniciaram corretamente:

```bash
sudo docker compose ps
sudo docker compose logs --tail 30 backend
```

Nos logs do backend, você deve ver:
- `No pending migrations to apply.` (ou as migrations sendo aplicadas)
- `Seed de admin criado com sucesso`
- `API ouvindo em http://localhost:3001`

Acesse no navegador: `http://IP_DA_NOVA_VM`

---

## 4. Configurando um Domínio Próprio + HTTPS (Certbot / Let's Encrypt)

Se desejar publicar o sistema com um domínio amigável e cadeado seguro (`https://seu-dominio.com`), siga os passos abaixo.

### 4.1. Apontamento DNS
No painel de DNS do seu provedor (Cloudflare, Registro.br, AWS Route 53, etc.), crie um registro do **tipo `A`**:
- **Tipo:** `A`
- **Nome / Host:** `@` ou subdomínio desejado (ex: `emporiohenz`)
- **Destino / Valor:** `IP_PUBLICO_DA_VM`
- **Proxy (se usar Cloudflare):** deixe em **Somente DNS** (nuvem cinza) durante a emissão do certificado.

---

### 4.2. Liberar a porta 80 da VM para o Nginx + Certbot
No `.env` da VM (`~/projeto/.env`), altere a porta do container frontend para `8080` e atualize a origem do frontend para `https://`:

```env
ORIGEM_DO_FRONTEND=https://seu-dominio.com
APP_URL=https://seu-dominio.com
FRONTEND_PORT=8080
```

Aplique a alteração no Docker:

```bash
cd ~/projeto
sudo docker compose up -d
```

---

### 4.3. Instalar Nginx e Certbot na VM

```bash
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx
```

---

### 4.4. Configurar o Proxy Reverso do Nginx
Crie o arquivo de configuração para o seu domínio:

```bash
sudo nano /etc/nginx/sites-available/seu-dominio.com
```

Cole o conteúdo abaixo (substituindo `seu-dominio.com` pelo seu domínio real):

```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    client_max_body_size 20M;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```


> `client_max_body_size 20M;` evita erro `413` ao fazer upload de imagens maiores no painel administrativo.

Ative a configuração, remova a padrão e inicie o Nginx:

```bash
sudo ln -sf /etc/nginx/sites-available/seu-dominio.com /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl start nginx
```

*(Caso o Nginx já esteja rodando, use `sudo systemctl reload nginx`).*

---

### 4.5. Emitir o Certificado SSL (HTTPS)
Libere as portas HTTP/HTTPS no firewall (se o UFW estiver ativo) e execute o Certbot:

```bash
sudo ufw allow 'Nginx Full' 2>/dev/null || true
sudo certbot --nginx -d seu-dominio.com
```

Informe seu e-mail para avisos de renovação e aceite os termos (`Y`). O Certbot configurará a porta `443` e o redirecionamento automático de `http://` para `https://`.

Para testar a renovação automática:
```bash
sudo certbot renew --dry-run
```

---

## 5. Como Atualizar o Projeto Depois de Publicado

Sempre que novas alterações forem enviadas para a branch `main` do GitHub, basta atualizar o código e reconstruir os containers na VM:

```bash
cd ~/projeto
git pull
sudo docker compose up -d --build
```

> **Observação:**
> - O `git pull` **não sobrescreve** o seu arquivo `.env`.
> - Os dados do PostgreSQL ficam salvos no volume `postgres_data` (não execute `docker compose down -v`, pois a flag `-v` apaga o volume do banco).
