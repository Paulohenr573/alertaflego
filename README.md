# Alerta de Fôlego

**FACET-SNP-310 – Trabalho Final (2026.2)**

Aplicação full stack educativa para registrar e consultar eventos de tragada sem expor endereços exatos. O projeto separa um frontend Vue 3 de uma API Express protegida por JWT e persistência MySQL.

## Integrante

- Paulo Henrique Andrade Geraldi – [@Paulohenr573](https://github.com/Paulohenr573)

## Tema, entidades e funcionalidades

- **Eventos de tragada:** entidade principal com data, quantidade, produto, intensidade, gatilho, localização agregada, alerta e observações.
- **Categorias:** entidade secundária relacionada por chave estrangeira; cada evento pertence a uma categoria.
- Dashboard educativo com simulação de registro.
- CRUD completo das duas entidades pela API.
- Consulta com busca e filtros combináveis enviados por query string.
- Validação, confirmação de exclusão, carregamento e mensagens em português.
- Integração externa com ViaCEP usando Axios; logradouro nunca é armazenado ou exibido.
- Dados isolados por usuário autenticado.

## Autenticação

Foi implementada a **Opção A – JWT próprio**. O cadastro cria um usuário com senha armazenada usando hash `bcryptjs`; o login devolve um token com expiração. Todas as rotas de categorias e eventos exigem `Authorization: Bearer <token>`.

Para criar o primeiro usuário, execute o backend e use o botão **Criar uma conta** na tela de login. Também é possível chamar:

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Usuário de teste","email":"teste@example.com","senha":"senha123"}'
```

## Tecnologias

- Frontend: Vue 3, Vite, TypeScript, Vue Router, Pinia, Vuetify e Axios.
- Backend: Node.js, Express, mysql2/promise, JWT, bcryptjs, CORS e dotenv.
- Banco: MySQL 8+.
- API externa: ViaCEP.

## Como executar

Requer Node.js 20+, pnpm e MySQL 8+.

### 1. Banco de dados

```bash
mysql -u root -p < backend/schema.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# ajuste DB_HOST, DB_USER, DB_PASSWORD, DB_NAME e JWT_SECRET
npm install
npm run dev
```

A API estará em `http://localhost:3001`.

### 3. Frontend

Em outro terminal, na raiz:

```bash
cp .env.example .env  # opcional; o padrão aponta para localhost:3001/api
pnpm install
pnpm dev
```

A aplicação estará em `http://localhost:3000`.

Para gerar a versão de produção do frontend:

```bash
pnpm build
pnpm preview
```

## Rotas da API

Públicas:

| Método | Caminho | Descrição |
|---|---|---|
| GET | `/api/health` | Verifica disponibilidade |
| POST | `/api/auth/register` | Cria usuário e devolve JWT |
| POST | `/api/auth/login` | Autentica e devolve JWT |

Protegidas por Bearer token:

| Método | Caminho | Descrição |
|---|---|---|
| GET | `/api/eventos` | Lista eventos; aceita `search`, `tipoProduto`, `intensidade`, `alertaAtivo`, `quantidadeMin`, `quantidadeMax`, `dataFrom`, `dataTo` e `categoriaId` |
| GET | `/api/eventos/:id` | Consulta um evento |
| POST | `/api/eventos` | Cadastra evento |
| PUT | `/api/eventos/:id` | Atualiza evento |
| DELETE | `/api/eventos/:id` | Exclui evento |
| GET | `/api/categorias` | Lista categorias |
| POST | `/api/categorias` | Cadastra categoria |
| PUT | `/api/categorias/:id` | Atualiza categoria |
| DELETE | `/api/categorias/:id` | Exclui categoria sem eventos vinculados |

## Estrutura

```text
backend/
  schema.sql
  .env.example
  src/
    server.js
    db.js
    middleware.js
    auth.js
    events.js
    categories.js
src/
  stores/auth.ts
  stores/events.ts
  services/api.ts
  services/viacep.ts
  views/LoginView.vue
  views/HomeView.vue
  views/CrudView.vue
  views/CategoriasView.vue
  views/ConsultaView.vue
```

## Segurança e privacidade

As consultas SQL usam parâmetros `?`, os segredos ficam em `.env`, as rotas de entidades rejeitam requisições sem token válido e o frontend redireciona para login quando o token expira. A localização é apresentada apenas de maneira agregada; o CEP é mascarado na consulta.

O dashboard contém indicadores educativos e não representa diagnóstico médico nem prevalência populacional.
