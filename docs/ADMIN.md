# 👨‍💼 Guia do Painel Administrativo

O painel administrativo permite gerenciar todo o e-commerce de forma centralizada.

## 🔐 Acesso

**URL:** `frontend/admin/index.html`

**Credenciais padrão:**
- Email: `admin@ecommerce.com`
- Senha: `admin123`

⚠️ **Importante:** Apenas usuários com `is_admin = true` podem acessar o painel.

---

## 📊 Abas do Painel

### 1️⃣ Pedidos

Gerenciamento completo de todos os pedidos realizados.

#### Funcionalidades:

**Filtros:**
- Todos os Status
- Pendente
- Em Processamento
- Enviado
- Entregue
- Cancelado

**Informações Exibidas:**
- ID do pedido
- Nome e email do cliente
- Data e hora do pedido
- Endereço de entrega completo
- Método de pagamento
- Lista de produtos comprados
- Valor total

**Ações Disponíveis:**

##### Para Pedidos PENDENTES:
- ✅ **Processar Pedido** → Muda para "Em Processamento"
- ✅ **Marcar como Enviado** → Muda direto para "Enviado"
- ✅ **Marcar como Entregue** → Muda direto para "Entregue"
- ❌ **Cancelar Pedido** → Cancela o pedido

##### Para Pedidos EM PROCESSAMENTO:
- ✅ **Marcar como Enviado** → Muda para "Enviado"
- ✅ **Marcar como Entregue** → Muda direto para "Entregue"
- ❌ **Cancelar Pedido** → Cancela o pedido

##### Para Pedidos ENVIADOS:
- ✅ **Marcar como Entregue** → Finaliza o pedido
- ❌ **Cancelar Pedido** → Cancela o pedido

##### Para Pedidos ENTREGUES ou CANCELADOS:
- 🔒 Nenhuma ação disponível (status final)

**Fluxo Recomendado:**
```
Pendente → Em Processamento → Enviado → Entregue
```

**Fluxo Alternativo (Mais Rápido):**
```
Pendente → Enviado → Entregue
```

---

### 2️⃣ Estoque

Controle de produtos e quantidades disponíveis.

#### Funcionalidades:

**Visualização:**
- Lista todos os produtos cadastrados
- Mostra quantidade atual em estoque
- Exibe preço de cada produto

**Ações:**
- 📦 **Atualizar Estoque**: Alterar quantidade disponível
- Campo de input para nova quantidade
- Botão "Atualizar" para confirmar

**Como Usar:**
1. Localize o produto na lista
2. Digite a nova quantidade no campo
3. Clique em "Atualizar"
4. A mudança é refletida imediatamente

**Casos de Uso:**
- Adicionar produtos após recebimento de fornecedor
- Corrigir divergências de inventário
- Zerar estoque de produto descontinuado

---

### 3️⃣ Estatísticas

Dashboard com métricas importantes do negócio.

#### Métricas Exibidas:

**📊 Total de Vendas**
- Soma de todos os pedidos realizados
- Inclui apenas pedidos não cancelados
- Formato: R$ X.XXX,XX

**📦 Pedidos Pendentes**
- Quantidade de pedidos aguardando processamento
- Alerta visual se houver muitos pendentes

**🛍️ Total de Pedidos**
- Contador geral de todos os pedidos
- Inclui todos os status

**🏆 Produtos Mais Vendidos**
- Top 5 produtos por quantidade vendida
- Mostra nome do produto e unidades vendidas
- Útil para gestão de estoque

**Atualização:**
- Dados carregados automaticamente ao abrir a aba
- Clique na aba novamente para atualizar

---

## 🎨 Interface

### Design:
- **Cores:** Tema verde (mesma identidade do site)
- **Layout:** Responsivo e moderno
- **Navegação:** Tabs para fácil acesso
- **Cards:** Informações organizadas em cards

### Status Colors:
- 🟡 **Pendente**: Amarelo
- 🔵 **Em Processamento**: Azul
- 🟣 **Enviado**: Roxo
- 🟢 **Entregue**: Verde
- 🔴 **Cancelado**: Vermelho

---

## 🔄 Workflow Típico

### Rotina Diária:

1. **Manhã - Verificar Novos Pedidos**
   - Abrir aba "Pedidos"
   - Filtrar por "Pendente"
   - Processar cada pedido
   - Verificar estoque disponível

2. **Durante o Dia - Enviar Pedidos**
   - Filtrar por "Em Processamento"
   - Após despacho, marcar como "Enviado"
   - Atualizar estoque se necessário

3. **Tarde - Atualizar Entregas**
   - Filtrar por "Enviado"
   - Confirmar entregas realizadas
   - Marcar como "Entregue"

4. **Fim do Dia - Análise**
   - Abrir aba "Estatísticas"
   - Revisar total de vendas
   - Verificar produtos mais vendidos
   - Planejar reposição de estoque

---

## ⚠️ Boas Práticas

### ✅ Fazer:
- Processar pedidos pendentes rapidamente
- Manter estoque sempre atualizado
- Conferir dados antes de atualizar status
- Verificar endereço de entrega antes de enviar
- Usar "Cancelar" apenas quando necessário

### ❌ Evitar:
- Deixar muitos pedidos pendentes
- Atualizar estoque sem conferir físico
- Pular etapas do fluxo sem motivo
- Cancelar pedidos sem comunicar cliente

---

## 🐛 Solução de Problemas

### Pedidos não aparecem no filtro
- Verifique se o servidor está rodando
- Recarregue a página (F5)
- Abra o Console (F12) para ver erros
- Confirme que o banco tem dados

### Não consigo atualizar status
- Verifique conexão com internet
- Certifique-se de estar logado como admin
- Veja se o token não expirou (refaça login)

### Estatísticas não carregam
- Aguarde alguns segundos
- Verifique se há pedidos no banco
- Clique novamente na aba "Estatísticas"

---

## 🔒 Segurança

- ✅ Apenas admins podem acessar
- ✅ Verificação de token em todas as ações
- ✅ Logs de ações no console para auditoria
- ✅ Confirmações antes de mudanças críticas

---

## 📱 Atalhos Úteis

| Ação | Atalho |
|------|--------|
| Abrir Console | F12 |
| Recarregar Página | F5 ou Ctrl+R |
| Buscar na Página | Ctrl+F |
| Zoom In/Out | Ctrl + / Ctrl - |

---

**💡 Dica:** Mantenha o painel admin aberto em uma aba separada para acompanhar pedidos em tempo real!
