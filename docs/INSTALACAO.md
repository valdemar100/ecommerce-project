# 📦 Guia de Instalação

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (v14 ou superior) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 ou superior) - [Download](https://www.postgresql.org/download/)
- **Git** - [Download](https://git-scm.com/)

## Passo 1: Clonar o Repositório

```bash
git clone <url-do-repositorio>
cd projeto_Ecomerce
```

## Passo 2: Configurar o Banco de Dados

### 2.1 Criar o Banco de Dados

Abra o pgAdmin ou psql e execute:

```sql
CREATE DATABASE ecommerce_db;
```

### 2.2 Criar as Tabelas

Execute os seguintes comandos SQL:

```sql
-- Tabela de usuários
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de produtos
CREATE TABLE produtos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(200) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL,
    estoque INTEGER DEFAULT 0,
    imagem VARCHAR(255),
    categoria VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de endereços
CREATE TABLE enderecos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    rua VARCHAR(200) NOT NULL,
    numero VARCHAR(20) NOT NULL,
    complemento VARCHAR(100),
    bairro VARCHAR(100) NOT NULL,
    cidade VARCHAR(100) NOT NULL,
    estado VARCHAR(2) NOT NULL,
    cep VARCHAR(9) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de pedidos
CREATE TABLE pedidos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id),
    endereco_id INTEGER REFERENCES enderecos(id),
    valor_total DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pendente',
    metodo_pagamento VARCHAR(50),
    data_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de itens do pedido
CREATE TABLE pedido_itens (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER REFERENCES pedidos(id) ON DELETE CASCADE,
    produto_id INTEGER REFERENCES produtos(id),
    quantidade INTEGER NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL
);

-- Criar índices para melhor performance
CREATE INDEX idx_pedidos_usuario ON pedidos(usuario_id);
CREATE INDEX idx_pedidos_status ON pedidos(status);
CREATE INDEX idx_enderecos_usuario ON enderecos(usuario_id);
```

### 2.3 Inserir Usuário Admin

```sql
-- Senha: admin123 (hash bcrypt)
INSERT INTO usuarios (nome, email, senha, is_admin) 
VALUES ('Administrador', 'admin@ecommerce.com', '$2b$10$YourHashedPasswordHere', TRUE);
```

## Passo 3: Configurar o Backend

### 3.1 Instalar Dependências

```bash
cd backend
npm install
```

### 3.2 Configurar Conexão com Banco

Edite o arquivo `backend/server.js` e ajuste as credenciais:

```javascript
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'ecommerce_db',
    password: 'sua_senha_aqui',
    port: 5432,
});
```

### 3.3 Testar Conexão

```bash
node test-db.js
```

Você deve ver: ✅ Conexão com PostgreSQL bem-sucedida!

## Passo 4: Iniciar o Servidor

```bash
node server.js
```

O servidor estará rodando em: `http://localhost:3000`

## Passo 5: Abrir o Frontend

Abra o arquivo `frontend/pages/index.html` no navegador ou use um servidor local:

```bash
# Opção 1: Live Server (VS Code Extension)
# Clique com botão direito em index.html > "Open with Live Server"

# Opção 2: Usando Python
cd frontend
python -m http.server 8080

# Opção 3: Usando Node.js (http-server)
npx http-server frontend -p 8080
```

Acesse: `http://localhost:8080/pages/index.html`

## Verificar Instalação

### Testar o Frontend
1. Acesse a página inicial
2. Veja se os produtos aparecem
3. Tente fazer login com: `admin@ecommerce.com` / `admin123`

### Testar o Painel Admin
1. Faça login como admin
2. Acesse: `frontend/admin/index.html`
3. Verifique se os pedidos aparecem

## Problemas Comuns

### ❌ Erro: "Cannot connect to database"
- Verifique se o PostgreSQL está rodando
- Confirme usuário e senha no `server.js`

### ❌ Erro: "Port 3000 already in use"
- Mude a porta no `server.js`: `app.listen(3001)`

### ❌ Produtos não aparecem
- Verifique se o servidor backend está rodando
- Abra o Console do navegador (F12) para ver erros
- Confirme que a API está respondendo: `http://localhost:3000/api/produtos`

### ❌ CORS Error
- Certifique-se de que o CORS está habilitado no `server.js`
- O código já inclui: `app.use(cors())`

## Próximos Passos

Depois da instalação, consulte:
- [API.md](./API.md) - Documentação das rotas da API
- [FUNCIONALIDADES.md](./FUNCIONALIDADES.md) - Lista completa de funcionalidades
- [ADMIN.md](./ADMIN.md) - Guia do painel administrativo

---

✅ **Instalação concluída!** Você está pronto para usar o sistema.
