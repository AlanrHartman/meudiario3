# Deploy Hostinger - Meu Diario IA

Este guia prepara e publica o Meu Diario IA em producao na Hostinger VPS/Cloud usando Node.js, PM2, Nginx, SSL, Supabase e OpenAI API.

## 1. Requisitos

- Plano Hostinger VPS ou Cloud com acesso SSH.
- Node.js 20.11 ou superior.
- npm 10 ou superior.
- Dominio configurado na Hostinger ou em outro provedor DNS.
- Projeto Supabase criado.
- Chave da OpenAI API criada.

## 2. Arquivos de producao incluidos

O projeto ja contem:

- `package.json` com scripts `dev`, `build`, `start` e `lint`.
- `.env.example` com variaveis de ambiente.
- `next.config.ts` com configuracao de producao.
- `public/manifest.json` para PWA.
- `public/icon-192.png`, `public/icon-512.png` e `public/apple-touch-icon.png`.
- `app/robots.ts` e `app/sitemap.ts`.
- Paginas legais em `/politica-de-privacidade` e `/termos-de-uso`.
- Paginas comerciais em `/precos` e `/demo`.
- `ecosystem.config.cjs` para PM2.
- `nginx/meu-diario-ia.conf` como base para proxy reverso.

## 3. Variaveis de ambiente

Crie um arquivo `.env.production` no servidor a partir de `.env.example`.

```bash
cp .env.example .env.production
nano .env.production
```

Preencha:

```bash
NEXT_PUBLIC_APP_NAME="Meu Diario IA"
NEXT_PUBLIC_APP_DESCRIPTION="Diario inteligente com IA para autoconhecimento e evolucao pessoal."
NEXT_PUBLIC_APP_URL="https://seudominio.com.br"
NEXT_PUBLIC_SITE_URL="https://seudominio.com.br"
NEXT_PUBLIC_ENABLE_PWA="true"

NEXT_PUBLIC_SUPABASE_URL="https://seu-projeto.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="sua-chave-anon"
SUPABASE_SERVICE_ROLE_KEY="sua-chave-service-role"

OPENAI_API_KEY="sua-chave-openai"
OPENAI_MODEL="gpt-4o-mini"
AI_PROVIDER="openai"

PORT="3000"
HOSTNAME="0.0.0.0"
```

Importante:

- Nunca exponha `SUPABASE_SERVICE_ROLE_KEY` no navegador.
- Nunca publique `OPENAI_API_KEY` em repositorios publicos.
- Use `NEXT_PUBLIC_SITE_URL` com o dominio final em producao.

## 4. Configurar Supabase

No painel do Supabase:

1. Abra **Authentication > URL Configuration**.
2. Configure **Site URL**:

```text
https://seudominio.com.br
```

3. Configure **Redirect URLs**:

```text
https://seudominio.com.br/auth/callback
http://localhost:3000/auth/callback
http://localhost:3001/auth/callback
```

4. Se usar login com Google, configure o provedor em **Authentication > Providers > Google**.
5. Rode os SQLs do projeto no editor SQL do Supabase:

```text
supabase/ai-memory.sql
supabase/user-profiles.sql
supabase/advanced-features.sql
supabase/visual-experiences.sql
```

## 5. Enviar o projeto para a VPS

No seu computador, envie por Git ou copie os arquivos para a VPS.

Opcao recomendada com Git:

```bash
ssh root@IP_DA_VPS
mkdir -p /var/www
cd /var/www
git clone URL_DO_REPOSITORIO meu-diario-ia
cd meu-diario-ia
```

Opcao com upload manual:

```bash
scp -r ./meu-diario-ia root@IP_DA_VPS:/var/www/meu-diario-ia
```

## 6. Instalar Node.js

Na VPS:

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

## 7. Instalar dependencias e gerar build

Dentro da pasta do projeto:

```bash
cd /var/www/meu-diario-ia
npm install
npm run build
```

Teste localmente na VPS:

```bash
npm run start
```

O app deve iniciar em `http://IP_DA_VPS:3000`.

## 8. Rodar com PM2

Instale o PM2:

```bash
sudo npm install -g pm2
```

Inicie usando o arquivo incluido no projeto:

```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Comandos uteis:

```bash
pm2 status
pm2 logs meu-diario-ia
pm2 restart meu-diario-ia
pm2 stop meu-diario-ia
```

## 9. Configurar Nginx

Instale o Nginx:

```bash
sudo apt install -y nginx
```

Copie a configuracao base:

```bash
sudo cp nginx/meu-diario-ia.conf /etc/nginx/sites-available/meu-diario-ia
sudo nano /etc/nginx/sites-available/meu-diario-ia
```

Troque `seudominio.com.br` pelo dominio real.

Ative o site:

```bash
sudo ln -s /etc/nginx/sites-available/meu-diario-ia /etc/nginx/sites-enabled/meu-diario-ia
sudo nginx -t
sudo systemctl reload nginx
```

## 10. Configurar dominio personalizado

No DNS do dominio, crie:

```text
Tipo: A
Nome: @
Valor: IP_DA_VPS
TTL: Automatico

Tipo: A
Nome: www
Valor: IP_DA_VPS
TTL: Automatico
```

A propagacao pode levar alguns minutos ou horas.

## 11. Ativar SSL

Instale Certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
```

Emita o certificado:

```bash
sudo certbot --nginx -d seudominio.com.br -d www.seudominio.com.br
```

Teste renovacao:

```bash
sudo certbot renew --dry-run
```

## 12. Atualizar uma nova versao

Na VPS:

```bash
cd /var/www/meu-diario-ia
git pull
npm install
npm run build
pm2 restart meu-diario-ia
```

## 13. Checklist final

- `npm install` executa sem erro.
- `npm run build` finaliza com sucesso.
- `npm run start` sobe o app em producao.
- Dominio aponta para a VPS.
- HTTPS esta ativo.
- Supabase tem `Site URL` e `Redirect URLs` corretos.
- `OPENAI_API_KEY` esta preenchida no servidor.
- `/manifest.json` abre no navegador.
- `/robots.txt` abre no navegador.
- `/sitemap.xml` abre no navegador.
- `/politica-de-privacidade` abre no navegador.
- `/termos-de-uso` abre no navegador.
- `/precos`, `/demo`, `/login`, `/cadastro` e `/dashboard` abrem corretamente.
- `/mural`, `/calendario` e `/espelho-do-futuro` abrem corretamente.

## 14. Comando minimo de producao

O projeto esta preparado para rodar com:

```bash
npm install
npm run build
npm run start
```
