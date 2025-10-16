# 🔌 Documentação da API

Base URL: `http://localhost:3000/api`

## 🔐 Autenticação

### Registrar Usuário
```http
POST /api/auth/registrar
Content-Type: application/json

{
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "senha123"
}
```

**Resposta (201):**
```json
{
  "message": "Usuário registrado com sucesso",
  "userId": 1
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "joao@email.com",
  "senha": "senha123"
}
```

**Resposta (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "nome": "João Silva",
    "email": "joao@email.com",
    "is_admin": false
  }
}
```

---

## 👤 Usuários

### Obter Perfil
```http
GET /api/usuarios/perfil
Authorization: Bearer {token}
```

**Resposta (200):**
```json
{
  "id": 1,
  "nome": "João Silva",
  "email": "joao@email.com",
  "is_admin": false
}
```

### Atualizar Dados
```http
PUT /api/usuarios/perfil
Authorization: Bearer {token}
Content-Type: application/json

{
  "nome": "João Pedro Silva",
  "email": "joaopedro@email.com"
}
```

### Alterar Senha
```http
PUT /api/usuarios/senha
Authorization: Bearer {token}
Content-Type: application/json

{
  "senhaAtual": "senha123",
  "novaSenha": "novaSenha456"
}
```

---

## 📦 Produtos

### Listar Produtos
```http
GET /api/produtos
```

**Resposta (200):**
```json
[
  {
    "id": 1,
    "nome": "Notebook Dell",
    "descricao": "Core i7, 16GB RAM",
    "preco": 3500.00,
    "estoque": 10,
    "imagem": "notebook.jpg",
    "categoria": "informatica"
  }
]
```

### Obter Produto por ID
```http
GET /api/produtos/:id
```

---

## 📍 Endereços

### Listar Endereços do Usuário
```http
GET /api/enderecos
Authorization: Bearer {token}
```

**Resposta (200):**
```json
[
  {
    "id": 1,
    "rua": "Rua das Flores",
    "numero": "123",
    "complemento": "Apt 45",
    "bairro": "Centro",
    "cidade": "São Paulo",
    "estado": "SP",
    "cep": "01234-567"
  }
]
```

### Criar Endereço
```http
POST /api/enderecos
Authorization: Bearer {token}
Content-Type: application/json

{
  "rua": "Rua das Flores",
  "numero": "123",
  "complemento": "Apt 45",
  "bairro": "Centro",
  "cidade": "São Paulo",
  "estado": "SP",
  "cep": "01234567"
}
```

### Deletar Endereço
```http
DELETE /api/enderecos/:id
Authorization: Bearer {token}
```

---

## 🛒 Pedidos

### Criar Pedido
```http
POST /api/pedidos
Authorization: Bearer {token}
Content-Type: application/json

{
  "endereco_id": 1,
  "itens": [
    {
      "produto_id": 1,
      "quantidade": 2,
      "preco_unitario": 3500.00
    }
  ],
  "valor_total": 7000.00,
  "metodo_pagamento": "Cartão de Crédito"
}
```

**Resposta (201):**
```json
{
  "message": "Pedido criado com sucesso",
  "pedidoId": 1
}
```

### Listar Pedidos do Usuário
```http
GET /api/pedidos
Authorization: Bearer {token}
```

---

## 🔧 Admin - Pedidos

### Listar Todos os Pedidos (Admin)
```http
GET /api/admin/pedidos
Authorization: Bearer {token}
```

**Resposta (200):**
```json
[
  {
    "id": 1,
    "usuario_nome": "João Silva",
    "usuario_email": "joao@email.com",
    "valor_total": 7000.00,
    "status": "Pendente",
    "metodo_pagamento": "Cartão de Crédito",
    "data_pedido": "2025-10-16T16:14:00.000Z",
    "endereco_completo": "Rua das Flores, 123 - Centro, São Paulo/SP - 01234-567",
    "itens": [
      {
        "produto_nome": "Notebook Dell",
        "quantidade": 2,
        "preco_unitario": 3500.00
      }
    ]
  }
]
```

### Atualizar Status do Pedido
```http
PUT /api/admin/pedidos/:id/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "Enviado"
}
```

**Status possíveis:**
- `Pendente`
- `Em Processamento`
- `Enviado`
- `Entregue`
- `Cancelado`

---

## 📊 Admin - Estoque

### Listar Produtos com Estoque
```http
GET /api/admin/produtos
Authorization: Bearer {token}
```

### Atualizar Estoque
```http
PUT /api/admin/produtos/:id/estoque
Authorization: Bearer {token}
Content-Type: application/json

{
  "estoque": 50
}
```

---

## 📈 Admin - Estatísticas

### Obter Estatísticas
```http
GET /api/admin/estatisticas
Authorization: Bearer {token}
```

**Resposta (200):**
```json
{
  "totalVendas": 35000.00,
  "pedidosPendentes": 5,
  "totalPedidos": 20,
  "produtosMaisVendidos": [
    {
      "produto_nome": "Notebook Dell",
      "total_vendido": 15
    }
  ]
}
```

---

## 🚚 Frete

### Calcular Frete (ViaCEP)
```http
GET /api/frete/:cep
```

**Resposta (200):**
```json
{
  "cep": "01234-567",
  "localidade": "São Paulo",
  "uf": "SP",
  "valorFrete": 15.00,
  "prazoEntrega": 5
}
```

---

## ⚠️ Códigos de Erro

| Código | Descrição |
|--------|-----------|
| 400 | Bad Request - Dados inválidos |
| 401 | Unauthorized - Token inválido ou ausente |
| 403 | Forbidden - Sem permissão (não é admin) |
| 404 | Not Found - Recurso não encontrado |
| 409 | Conflict - Email já cadastrado |
| 500 | Internal Server Error - Erro no servidor |

---

## 🔒 Segurança

- Todas as senhas são criptografadas com **bcrypt**
- Autenticação via **JWT** com expiração de 24h
- Rotas admin protegidas por middleware
- Validação de dados em todas as requisições

---

## 📝 Notas

- O token JWT deve ser enviado no header `Authorization: Bearer {token}`
- CEPs devem ser enviados sem formatação (apenas números)
- Valores monetários em formato decimal (10.50)
- Datas no formato ISO 8601
