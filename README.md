# 🛒 Projeto E-commerce

Sistema completo de e-commerce com frontend em HTML/CSS/JavaScript e backend em Node.js + PostgreSQL.

## 🚀 Funcionalidades

### Frontend
- ✅ Sistema de autenticação (Login/Registro)
- ✅ Catálogo de produtos
- ✅ Carrinho de compras
- ✅ Sistema de checkout com cálculo de frete
- ✅ Gerenciamento de endereços
- ✅ Perfil do usuário (editar dados, senha, endereços)
- ✅ Múltiplos métodos de pagamento

### Painel Administrativo
- ✅ Gerenciamento de pedidos (filtros por status)
- ✅ Atualização de status (Pendente → Processamento → Enviado → Entregue)
- ✅ Controle de estoque
- ✅ Estatísticas de vendas
- ✅ Interface responsiva com design moderno

## 🛠️ Tecnologias Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Banco de Dados**: PostgreSQL
- **Autenticação**: JWT (JSON Web Tokens)
- **API**: RESTful

## 📋 Pré-requisitos

- Node.js (v14 ou superior)
- PostgreSQL (v12 ou superior)
- Git

## 🔧 Instalação

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd projeto_Ecomerce
```

### 2. Configure o banco de dados

Crie um banco de dados PostgreSQL chamado `ecommerce_db` e execute os scripts SQL necessários para criar as tabelas.

**Estrutura principal:**
- `usuarios` - Dados dos usuários
- `produtos` - Catálogo de produtos
- `pedidos` - Pedidos realizados
- `pedido_itens` - Itens de cada pedido
- `enderecos` - Endereços dos usuários

### 3. Instale as dependências do backend
```bash
cd backend
npm install
```

### 4. Configure as variáveis de ambiente

Edite o arquivo `server.js` com suas credenciais do PostgreSQL:
```javascript
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'ecommerce_db',
    password: 'sua_senha',
    port: 5432,
});
```

### 5. Inicie o servidor
```bash
node server.js
```

O servidor estará rodando em `http://localhost:3000`

## 📁 Estrutura do Projeto

```
projeto_Ecomerce/
├── backend/
│   ├── server.js          # Servidor Express com todas as rotas
│   ├── package.json       # Dependências do backend
│   └── test-db.js         # Script de teste de conexão
├── frontend/
│   ├── pages/             # Páginas HTML
│   │   ├── index.html     # Página principal
│   │   ├── login.html     # Login
│   │   ├── registrar.html # Cadastro
│   │   ├── perfil.html    # Perfil do usuário
│   │   ├── checkout.html  # Finalizar compra
│   │   ├── sobre.html     # Sobre nós
│   │   └── contato.html   # Contato
│   ├── scripts/           # JavaScript
│   │   ├── script.js      # Lógica principal
│   │   ├── auth.js        # Autenticação
│   │   ├── perfil.js      # Gerenciamento de perfil
│   │   ├── checkout.js    # Processo de compra
│   │   ├── shipping.js    # Cálculo de frete
│   │   └── header.js      # Menu dinâmico
│   ├── styles/
│   │   └── style.css      # Estilos globais
│   ├── assets/
│   │   ├── produtos.json  # Dados dos produtos
│   │   └── imagens/       # Imagens dos produtos
│   └── admin/             # Painel administrativo
│       ├── index.html     # Interface admin
│       ├── admin.css      # Estilos do admin
│       └── admin.js       # Lógica do admin
└── docs/                  # Documentação
```

## 🔐 Usuários de Teste

### Usuário Admin
- Email: `admin@ecommerce.com`
- Senha: `admin123`

### Usuário Regular
- Você pode criar através da página de registro

## 📱 Páginas Disponíveis

- **/** - Página inicial com catálogo
- **/pages/login.html** - Login
- **/pages/registrar.html** - Cadastro
- **/pages/perfil.html** - Perfil do usuário
- **/pages/checkout.html** - Finalizar compra
- **/pages/sobre.html** - Sobre nós
- **/pages/contato.html** - Contato
- **/admin/** - Painel administrativo (requer login como admin)

## 🎨 Funcionalidades do Admin

1. **Gestão de Pedidos**
   - Visualizar todos os pedidos
   - Filtrar por status (Pendente, Em Processamento, Enviado, Entregue, Cancelado)
   - Atualizar status dos pedidos
   - Ver detalhes completos (cliente, endereço, itens, valores)

2. **Controle de Estoque**
   - Visualizar produtos e quantidades
   - Atualizar estoque individual

3. **Estatísticas**
   - Total de vendas
   - Pedidos pendentes
   - Produtos mais vendidos
   - Métricas de desempenho

## 🚀 Deploy

Para fazer deploy em produção:

1. Configure variáveis de ambiente seguras
2. Use HTTPS para todas as comunicações
3. Configure CORS adequadamente
4. Use um serviço de hospedagem confiável (Heroku, DigitalOcean, AWS, etc.)
5. Configure backup automático do banco de dados

## 📝 Licença

Este projeto é livre para uso educacional.

## 👨‍💻 Autor

Desenvolvido por Valdemar

---

**⚠️ Nota**: Este é um projeto educacional. Para uso em produção, implemente medidas adicionais de segurança.
