# E-commerce Performance Lab API

API REST local para aulas de testes de performance com k6 e JMeter. A aplicação usa Node.js, Express e armazenamento exclusivamente em memória; não depende de banco de dados nem de serviços externos. Os dados iniciais são criados novamente a cada inicialização.

## Requisitos e instalação

- Node.js 18 ou superior e npm.

Na pasta do projeto:

```bash
npm install
npm start
```

O serviço inicia em `http://localhost:3000`. Para desenvolvimento com reinício automático: `npm run dev`.

## Usuário de demonstração e autenticação

Credenciais: `admin@ecommerce.local` / `123456`.

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@ecommerce.local","password":"123456"}'
```

A resposta inclui `token` e `user`. Envie o token nas rotas protegidas usando `Authorization: Bearer <token>`. Também é possível criar uma conta com `POST /auth/register`.

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| GET | `/status` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | JWT |
| GET, POST | `/categories` | POST exige JWT |
| GET | `/categories/:id` | Público |
| GET, POST | `/products` | POST exige JWT |
| GET, PATCH, DELETE | `/products/:id` | PATCH/DELETE exigem JWT |
| GET | `/products/:id/stock` | Público |
| GET | `/search/products` | Público |
| GET, DELETE | `/cart` | JWT |
| POST | `/cart/items` | JWT |
| PATCH, DELETE | `/cart/items/:productId` | JWT |
| GET, POST | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| PATCH | `/orders/:id/status` | JWT |
| GET, PATCH | `/users/me` | JWT |

As listas de produtos aceitam `category`, `minPrice`, `maxPrice`, `search`, `page` e `limit`. A busca aceita `q`, `category`, `minPrice`, `maxPrice`, `page` e `limit`. `GET /orders` aceita filtro `status`.

## Exemplos

```bash
curl 'http://localhost:3000/products?category=Computers&minPrice=500&maxPrice=5000&page=1&limit=10'
curl 'http://localhost:3000/search/products?q=notebook&category=Computers&minPrice=1000&maxPrice=5000'
curl http://localhost:3000/status
curl http://localhost:3000/cart -H 'Authorization: Bearer SEU_TOKEN'
curl -X POST http://localhost:3000/cart/items -H 'Authorization: Bearer SEU_TOKEN' -H 'Content-Type: application/json' -d '{"productId":10,"quantity":2}'
curl -X POST http://localhost:3000/orders -H 'Authorization: Bearer SEU_TOKEN'
```

Exemplo de resposta paginada: `{"items":[{"id":1,"name":"Notebook Pro 15 1","categoryId":1,"price":49.9,"stock":20,"createdAt":"..."}],"page":1,"limit":10,"total":100,"totalPages":10}`. Um pedido contém `id`, `userId`, `items`, `total`, `status` e `createdAt`.

## Swagger / OpenAPI

Abra [http://localhost:3000/api-docs](http://localhost:3000/api-docs). A especificação JSON fica em `/api-docs/openapi.json`. No Swagger UI, use **Authorize** e informe o JWT para explorar rotas protegidas.

## Testes automatizados

```bash
npm test
```

Os testes usam Jest e Supertest e executam localmente sem serviços externos.

---

 

## Testes de performance com K6

Este projeto contém cenários de testes de performance automatizados utilizando K6, com foco na avaliação de autenticação, listagem de produtos e cadastro de usuários.

### Estrutura dos testes

```text
test/k6/
├── data/
│   └── users.json
├── modules/
│   ├── auth.js
│   ├── metrics.js
│   ├── products.js
│   ├── register.js
│   └── test-data.js
└── scenarios/
    ├── closed-model.js
    ├── open-model.js
    └── registration.js
```

### Requisitos implementados

| Requisito | Implementação |
|---|---|
| Ramp-up e ramp-down | `closed-model.js`, através de `stages` |
| Think time | `sleep()` nos cenários |
| Checks | Validação das respostas HTTP |
| Thresholds | Limites de erro e latência |
| Dados dinâmicos | `register.js`, com e-mails únicos |
| Reutilização de dados | Token JWT reutilizado após `setup()` |
| Variáveis de ambiente | `BASE_URL`, `USER_EMAIL` e `USER_PASSWORD` |
| Dados externos | `users.json` e `SharedArray` |
| Setup | Função `setup()` nos modelos de carga |
| Métricas customizadas | `metrics.js` |
| Modelo fechado | `closed-model.js` |
| Modelo aberto | `open-model.js`, com `constant-arrival-rate` |
| Modularização | Separação entre módulos, dados e cenários |

### Execução dos testes

Com a API em execução na porta 3000, execute os comandos na raiz do projeto.

**Modelo fechado:**

```bash
k6 run -e BASE_URL=http://localhost:3000 -e USER_EMAIL=admin@ecommerce.local -e USER_PASSWORD=123456 test/k6/scenarios/closed-model.js
```

**Modelo aberto:**

```bash
k6 run -e BASE_URL=http://localhost:3000 -e USER_EMAIL=admin@ecommerce.local -e USER_PASSWORD=123456 test/k6/scenarios/open-model.js
```

**Teste de cadastro:**

```bash
k6 run -e BASE_URL=http://localhost:3000 test/k6/scenarios/registration.js
```

### Relatório HTML

Para gerar o dashboard HTML:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=summary.html k6 run -e BASE_URL=http://localhost:3000 -e USER_EMAIL=admin@ecommerce.local -e USER_PASSWORD=123456 test/k6/scenarios/closed-model.js
```

O arquivo `summary.html` é gerado na raiz do projeto e pode ser aberto em um navegador.

### Resultados obtidos

Execução do modelo fechado:

- Checks aprovados: 100% (431 verificações).
- Requisições HTTP: 287.
- Taxa de falhas HTTP: 0%.
- Tempo médio de resposta: 31,33 ms.
- Percentil 95 (P95): 62,61 ms.
- Maior número de usuários virtuais: 5.

Os resultados representam a execução local realizada durante o desenvolvimento do projeto e podem variar conforme o ambiente e a carga aplicada.

## Análise de desempenho dos endpoints

Foram realizados testes de carga com K6 em dois grupos de endpoints.

### Análise de latência

| Endpoint | Tempo médio | P95 |
|---|---:|---:|
| GET /products | 272,39 ms | 812,29 ms |
| GET /search/products | 449,29 ms | 2015,95 ms |

- Total de requisições: 2.362
- Checks aprovados: 100%
- Falhas HTTP: 0%

### Análise de erros

| Endpoint | Taxa de erros | Tempo médio |
|---|---:|---:|
| GET /orders | 14,24% | 63,19 ms |

- Total de requisições: 1.883
- Erros observados: 268
- Relatório: endpoint-analysis.html

### Relatórios HTML

- `latency-analysis.html`: análise de latência.
- `endpoint-analysis.html`: análise de erros.