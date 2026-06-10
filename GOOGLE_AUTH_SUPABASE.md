# Login com Google via Supabase

Este projeto ja possui o fluxo de autenticacao implementado:

- Botao "Continuar com Google" em `/login` e `/cadastro`
- Callback OAuth em `/auth/callback`
- Protecao de `/dashboard` via middleware quando Supabase estiver configurado
- Logout no dashboard
- Nome/foto do usuario autenticado quando disponiveis

## 1. Variaveis locais

Crie `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXT_PUBLIC_SITE_URL=http://localhost:3001

NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=SUA_SERVICE_ROLE_KEY
```

Em producao, troque `NEXT_PUBLIC_APP_URL` e `NEXT_PUBLIC_SITE_URL` pelo dominio final.

## 2. Supabase

No painel do Supabase:

1. Va em Authentication > Providers.
2. Ative Google.
3. Informe o Client ID e Client Secret do Google Cloud.
4. Em Authentication > URL Configuration, adicione:

```txt
http://localhost:3001/auth/callback
https://seudominio.com.br/auth/callback
```

## 3. Google Cloud

No Google Cloud Console:

1. Crie credenciais OAuth 2.0.
2. Em Authorized redirect URIs, adicione:

```txt
https://SEU-PROJETO.supabase.co/auth/v1/callback
```

## 4. Banco e RLS

Execute o SQL em `supabase/ai-memory.sql` no SQL Editor do Supabase para criar tabelas e politicas RLS.

## 5. Teste local

```bash
npm install
npm run build
npm run start -- -p 3001
```

Abra:

```txt
http://localhost:3001/login
```
