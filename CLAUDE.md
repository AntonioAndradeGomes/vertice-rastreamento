# Vertice Rastreamento — Contexto do Projeto

## O que é o sistema

Sistema fullstack de rastreamento GPS em tempo real de usuários por empresa — comportamento similar ao Uber/99 para gestão corporativa. Empresas monitoram a localização dos seus usuários em tempo real via painel web.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Runtime | Bun |
| Backend | ElysiaJS (REST + WebSocket) |
| Web | React + Vite + React Router |
| Mobile | Expo bare workflow |
| Banco | PostgreSQL |
| ORM | Drizzle |
| Auth | better-auth |
| Monorepo | Bun workspaces + Turborepo |
| Linting | Biome |

---

## Estrutura do monorepo

```
vertice-rastreamento/
├── apps/
│   ├── server/          # ElysiaJS — API REST + WebSocket
│   │   └── src/index.ts
│   ├── web/             # React + Vite + React Router
│   │   └── src/
│   │       ├── routes/
│   │       ├── components/
│   │       └── lib/auth-client.ts
│   └── native/          # Expo bare
│       ├── app/         # expo-router (file-based)
│       ├── components/
│       └── lib/auth-client.ts
├── packages/
│   ├── db/              # Drizzle + schema + migrations
│   │   └── src/
│   │       ├── index.ts          # export do db (drizzle)
│   │       └── schema/
│   │           ├── auth.ts       # tabelas do better-auth (NÃO EDITAR)
│   │           └── index.ts      # re-exporta todos os schemas
│   ├── auth/            # configuração do better-auth
│   │   └── src/index.ts
│   ├── ui/              # Shadcn components compartilhados
│   ├── env/             # variáveis de ambiente tipadas
│   │   └── src/
│   │       ├── server.ts
│   │       ├── web.ts
│   │       └── native.ts
│   └── config/
│       └── tsconfig.base.json
├── bts.jsonc
├── turbo.json
├── bunfig.toml
└── package.json
```

---

## Banco de dados

### Tabelas do better-auth (já existem — NÃO modificar)

```
user          — id (text PK), name, email, emailVerified, image, createdAt, updatedAt
session       — id, expiresAt, token, userId (FK user)
account       — id, accountId, providerId, userId (FK user), password, ...
verification  — id, identifier, value, expiresAt
```

### Tabelas a criar (Fase 1)

**Extensão do `user`** — adicionar via `better-auth` plugin ou colunas extras:
- `cpf` text unique
- `phone` text
- `role` enum: `SYSTEM_ADMIN | COMPANY_ADMIN | USER`

**`companies`**
- `id` text PK (nanoid)
- `name` text notNull
- `cnpj` text unique notNull
- `email` text notNull
- `phone` text notNull
- `createdAt` timestamp
- `updatedAt` timestamp

**`user_companies`** — relação N:N entre user e companies
- `userId` text FK → user.id (cascade delete)
- `companyId` text FK → companies.id (cascade delete)
- PK composta: (userId, companyId)

**`tracking_sessions`** — histórico de quando rastreamento foi ligado/desligado
- `id` text PK
- `userId` text FK → user.id
- `companyId` text FK → companies.id
- `startedAt` timestamp notNull
- `endedAt` timestamp nullable
- `createdAt` timestamp

**`locations`** — posições GPS recebidas em tempo real
- `id` text PK
- `userId` text FK → user.id
- `companyId` text FK → companies.id
- `latitude` numeric(10,7) notNull
- `longitude` numeric(10,7) notNull
- `accuracy` numeric nullable
- `recordedAt` timestamp notNull
- `createdAt` timestamp

---

## Perfis de usuário

| Role | Descrição |
|---|---|
| `SYSTEM_ADMIN` | Criado via seed/CLI. Acesso total. Gerencia todas as empresas e usuários. |
| `COMPANY_ADMIN` | Vinculado a uma ou mais empresas. Vê localização em tempo real dos usuários da empresa. |
| `USER` | Usuário comum. Ativa/desativa rastreamento. Vê próprio histórico. |

**Importante:** relação user ↔ company é N:N — um usuário pode estar em múltiplas empresas.

---

## Módulos do sistema

### 1. Gestão de Empresas (SYSTEM_ADMIN)
- CRUD completo de empresas (nome, CNPJ, email, telefone)
- Listagem de usuários por empresa
- Adicionar/remover usuários de empresas
- Ao adicionar: associar usuário existente ou criar novo cadastro

### 2. Gestão de Usuários (SYSTEM_ADMIN)
- Listagem geral de todos os usuários
- Campos: nome, email, CPF, telefone, senha (criptografada), role
- Atribuir role: COMPANY_ADMIN ou USER

### 3. Painel da Empresa (COMPANY_ADMIN)
- Ver todos os usuários vinculados à(s) sua(s) empresa(s)
- Ver nome, status de rastreamento ativo/inativo
- Ver localização em tempo real no mapa — **sem reload de página**
- Atualização via WebSocket

### 4. Painel do Usuário (USER)
- Toggle para ativar/desativar envio de localização
- Quando ativo: envia coords continuamente para o servidor
- Dashboard com histórico de sessões (quando ligou/desligou, duração)

### 5. Rastreamento em Tempo Real
- **Web:** Geolocation API do browser → WebSocket → servidor
- **Mobile:** `expo-task-manager` + `expo-location` → background service → servidor
- **Servidor:** recebe coords, persiste em `locations`, faz broadcast por empresa via WebSocket

---

## Requisito crítico — Background service mobile

O rastreamento mobile **não para quando o app é fechado** — comportamento idêntico ao Uber.

Libs necessárias (instalar em `apps/native`):
```bash
bun add expo-location expo-task-manager expo-notifications
```

Comportamentos obrigatórios:
- App aberto: envio normal em tempo real
- App minimizado: envio continua
- App fechado pelo usuário: serviço continua rodando de forma autônoma
- Fechar o app ≠ parar rastreamento — só o toggle dentro do app para
- Notificação persistente obrigatória (foreground service notification)
- Resiliente a reboot: se dispositivo reiniciar com rastreamento ativo, serviço retoma automaticamente

---

## Autenticação

- `better-auth` já configurado em `packages/auth/src/index.ts`
- Email + password habilitado
- Plugin `expo()` do better-auth para suporte ao mobile
- `SYSTEM_ADMIN` criado via CLI/seed — **sem tela de cadastro pública**
- Senhas criptografadas (better-auth usa argon2 internamente)
- Proteção de rotas por role em todas as rotas da API

---

## Comunicação em tempo real

- Protocolo: **WebSocket** nativo do ElysiaJS (`.ws()`)
- Canal por empresa: admins recebem coords apenas dos usuários das suas empresas
- Web: conecta via WebSocket quando painel do admin está aberto
- Mobile: envia coords via WebSocket (ou HTTP polling como fallback)

---

## Design system

- Biblioteca: **Shadcn/ui** (já em `packages/ui`)
- Tema: **dark only**
- Cor primária: **verde**
- Nome da app: **Vertice Rastreamento**
- Vibe: denso de dados, operacional — referências: Datadog, Grafana, Linear
- Componentes customizados a criar:
  - `Badge` com variantes: `active` (pulsante), `inactive`, `success`, `warning`, `danger`
  - `StatusDot` — bolinha colorida com/sem pulso para tabelas
  - `Card` com variantes `default`, `raised`, `overlay`
  - `DataTable` — wrapper compacto do Shadcn Table

---

## Fases de desenvolvimento

### ✅ Fase 1 — Fundação (ATUAL)
- [ ] Estender tabela `user` com `cpf`, `phone`, `role`
- [ ] Criar schema: `companies`, `user_companies`, `tracking_sessions`, `locations`
- [ ] Atualizar `packages/db/src/schema/index.ts`
- [ ] Rodar migration
- [ ] Criar seed CLI do SYSTEM_ADMIN em `apps/server/src/seed.ts`

### 🔲 Fase 2 — Autenticação
- [ ] Middleware de role no ElysiaJS
- [ ] Guards: `requireSystemAdmin`, `requireCompanyAdmin`, `requireAuth`
- [ ] Rotas protegidas por perfil

### 🔲 Fase 3 — Gestão de empresas e usuários
- [ ] CRUD `/api/companies`
- [ ] CRUD `/api/users`
- [ ] Endpoints N:N: `/api/companies/:id/users`

### 🔲 Fase 4 — Rastreamento em tempo real
- [ ] WebSocket handler no ElysiaJS
- [ ] Endpoint de toggle (ativa/desativa rastreamento)
- [ ] Persist coords em `locations`
- [ ] Broadcast por empresa

### 🔲 Fase 5a — Web (React)
- [ ] Painel SYSTEM_ADMIN
- [ ] Painel COMPANY_ADMIN com mapa (react-leaflet)
- [ ] Painel USER com toggle + histórico

### 🔲 Fase 5b — Mobile (React Native)
- [ ] Login
- [ ] Toggle rastreamento
- [ ] Background service com expo-task-manager
- [ ] Foreground service notification
- [ ] Boot receiver

### 🔲 Fase 6 — Entrega
- [ ] docker-compose.yml finalizado
- [ ] .env.example
- [ ] README com setup completo
- [ ] `bun run seed` documentado

---

## Comandos úteis

```bash
# Subir banco
docker compose -f packages/db/docker-compose.yml up -d

# Rodar migrations
bun --filter @vertice-rastreamento/db db:push

# Dev completo
turbo dev

# Seed do admin
bun run seed
```

---

## Convenções do projeto

- IDs: `nanoid` (text, não uuid numérico)
- Timestamps: sempre `timestamp` com `defaultNow()`
- `updatedAt`: sempre com `.$onUpdate(() => new Date())`
- Nomes de tabelas: snake_case
- Nomes de colunas: snake_case no banco, camelCase no Drizzle
- Package imports: `@vertice-rastreamento/db`, `@vertice-rastreamento/auth`, `@vertice-rastreamento/ui`, `@vertice-rastreamento/env`
