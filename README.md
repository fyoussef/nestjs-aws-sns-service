# AWS SNS SMS (NestJS)

Este é um projeto inicial que implementa o envio de SMS pelo serviço **Amazon SNS** da AWS. A API é construída com **NestJS** e usa o **LocalStack** para simular o SNS em desenvolvimento local, sem precisar publicar mensagens na AWS real durante os testes.

O fluxo principal é simples: a aplicação recebe uma requisição HTTP, valida o payload e publica a mensagem no SNS (ou no endpoint do LocalStack, quando configurado).

## Stack

- [NestJS](https://nestjs.com/)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/sdk-for-javascript/) (`@aws-sdk/client-sns`)
- [LocalStack](https://docs.localstack.cloud/) (emulador AWS local)
- [class-validator](https://github.com/typestack/class-validator) / [class-transformer](https://github.com/typestack/class-transformer)
- [Swagger (OpenAPI)](https://docs.nestjs.com/openapi/introduction)

## Pré-requisitos

- Node.js 18+
- [pnpm](https://pnpm.io/)
- [Docker](https://www.docker.com/) (para o LocalStack via Docker Compose)
- Token do LocalStack Pro (variável `LOCALSTACK_AUTH_TOKEN`), se usar a imagem `localstack/localstack-pro` do `compose.yml`

## Configuração

### 1. Variáveis de ambiente

Copie o exemplo e ajuste os valores:

```bash
cp .env.example .env
```

| Variável | Descrição |
|----------|-----------|
| `USE_LOCALSTACK` | `true` para apontar o cliente SNS ao LocalStack |
| `LOCALSTACK_ENDPOINT` | URL do gateway LocalStack (ex.: `http://localhost:4566`) |
| `LOCALSTACK_AUTH_TOKEN` | Token de autenticação do LocalStack Pro |
| `AWS_REGION` | Região AWS (ex.: `us-east-1`) |
| `AWS_ACCESS_KEY_ID` | Chave de acesso (em local, valores de teste como `test` são aceitos) |
| `AWS_SECRET_ACCESS_KEY` | Segredo de acesso |

### 2. Subir o LocalStack

```bash
docker compose up -d
```

O gateway fica disponível em `http://localhost:4566`.

### 3. Instalar dependências e rodar a API

```bash
pnpm install
pnpm run start:dev
```

Por padrão a API escuta na porta **3000** (ou na definida em `PORT`).

## Documentação interativa (Swagger)

Com a aplicação em execução, abra:

**http://localhost:3000/api**

No Swagger UI você pode enviar requisições de teste diretamente pelo navegador, sem precisar de outra ferramenta HTTP.

## API HTTP

Base URL: `http://localhost:3000`

### `POST /sms/send`

Publica um SMS via SNS.

**Headers**

| Header | Valor |
|--------|--------|
| `Content-Type` | `application/json` |

**Body (JSON)**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `phoneNumber` | `string` | Sim | Número no formato **E.164** (ex.: `+5517999998888`) |
| `message` | `string` | Sim | Texto da mensagem (máx. 1600 caracteres) |
| `messageType` | `string` | Não | `Transactional` (padrão) ou `Promotional` |
| `senderId` | `string` | Não | ID do remetente (máx. 11 caracteres; suporte varia por operadora/país) |

**Tipos de mensagem (`messageType`)**

- **Transactional** — OTP, alertas críticos; maior confiabilidade de entrega (custo maior na AWS real).
- **Promotional** — marketing e notificações gerais; menor custo na AWS real.

**Exemplo de requisição**

```bash
curl -X POST http://localhost:3000/sms/send \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+5517999998888",
    "message": "Your verification code is 123456",
    "messageType": "Transactional",
    "senderId": "MyApp"
  }'
```

**Resposta de sucesso (`201 Created`)**

```json
{
  "messageId": "abc123-message-id",
  "phoneNumber": "+5517999998888",
  "success": true
}
```

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `messageId` | `string` | ID retornado pelo SNS para a publicação |
| `phoneNumber` | `string` | Número para o qual o SMS foi enviado |
| `success` | `boolean` | Indica que a publicação foi aceita pelo SNS |

**Erros de validação (`400 Bad Request`)**

Campos inválidos, ausentes ou propriedades não permitidas no body são rejeitados pelo `ValidationPipe` global. Exemplos:

- `phoneNumber` fora do padrão E.164
- `message` vazio ou acima de 1600 caracteres
- `messageType` diferente de `Transactional` ou `Promotional`
- campos extras não declarados no DTO (`forbidNonWhitelisted`)

**Exemplo de erro**

```json
{
  "statusCode": 400,
  "message": [
    "phoneNumber must be in E.164 format (e.g. +5517999998888)"
  ],
  "error": "Bad Request"
}
```

## Scripts úteis

| Comando | Descrição |
|---------|-----------|
| `pnpm run start:dev` | API em modo watch |
| `pnpm run build` | Compila o projeto |
| `pnpm run lint` | ESLint |
| `pnpm run test` | Testes unitários |

## Estrutura do projeto

```
src/
├── main.ts              # Bootstrap, ValidationPipe, Swagger
├── app.module.ts
├── sms.controller.ts    # Endpoint HTTP
├── sms.service.ts       # Lógica de publicação SNS
├── sns.service.ts       # Cliente SNS (AWS ou LocalStack)
├── dto/                 # DTOs com validação e schema OpenAPI
└── types/
```

## Próximos passos (sugestões)

- Tratamento centralizado de erros do AWS SDK
- Endpoint para consulta de opt-out (`isOptedOut` já existe no serviço)
- Testes e2e com LocalStack
- Deploy apontando para SNS real na AWS (sem `USE_LOCALSTACK`)
