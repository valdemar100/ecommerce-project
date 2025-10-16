document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    const usuario = JSON.parse(localStorage.getItem('usuario'));

    // Verificar se está logado e se é admin
    if (!token) {
        alert('Você precisa estar logado para acessar o painel administrativo.');
        window.location.href = '../pages/login.html';
        return;
    }

    // Verificar se é admin (email específico ou role)
    // Por enquanto, qualquer usuário logado pode acessar. Você pode adicionar verificação de role
    
    // Elementos DOM
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const pedidosLista = document.getElementById('pedidos-lista');
    const estoqueLista = document.getElementById('estoque-lista');
    const filterStatus = document.getElementById('filter-status');
    const logoutBtn = document.getElementById('logout-btn');

    // Sistema de Tabs
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.dataset.tab;
            
            // Remove active de todos
            tabButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Adiciona active no clicado
            btn.classList.add('active');
            document.getElementById(`tab-${tabName}`).classList.add('active');
            
            // Carrega dados da tab
            if (tabName === 'pedidos') loadPedidos();
            if (tabName === 'estoque') loadEstoque();
            if (tabName === 'estatisticas') loadEstatisticas();
        });
    });

    // Logout
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        localStorage.removeItem('carrinho');
        window.location.href = '../pages/login.html';
    });

    // Formatação de moeda
    function formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    // Formatação de data
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Status class mapping
    function getStatusClass(status) {
        const statusMap = {
            'Pendente': 'status-pendente',
            'Em Processamento': 'status-processamento',
            'Enviado': 'status-enviado',
            'Entregue': 'status-entregue',
            'Cancelado': 'status-cancelado'
        };
        return statusMap[status] || 'status-pendente';
    }

    // Carregar Pedidos
    async function loadPedidos(statusFilter = '') {
        try {
            pedidosLista.innerHTML = '<p style="text-align: center; color: #6b7280;">Carregando pedidos...</p>';
            
            const response = await fetch('http://localhost:3000/api/admin/pedidos', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Erro ${response.status}: ${response.statusText}`);
            }

            let pedidos = await response.json();

            console.log('Pedidos recebidos do servidor:', pedidos.length);
            console.log('Status ANTES da normalização:', pedidos.map(p => `"${p.status}"`));

            // Normalizar status dos pedidos
            pedidos = pedidos.map(p => ({
                ...p,
                status: (p.status || 'Pendente').trim()
            }));

            console.log('Status DEPOIS da normalização:', pedidos.map(p => `"${p.status}"`));
            console.log('Filtro selecionado:', `"${statusFilter}"`);

            // Filtrar por status se necessário (case-insensitive)
            if (statusFilter) {
                pedidos = pedidos.filter(p => p.status.toLowerCase() === statusFilter.toLowerCase());
            }

            console.log('Pedidos após filtro:', pedidos.length);

            if (pedidos.length === 0) {
                pedidosLista.innerHTML = '<p style="color: #6b7280; text-align: center; padding: 2rem;">Nenhum pedido encontrado.</p>';
                return;
            }

            pedidosLista.innerHTML = pedidos.map(pedido => `
                <div class="pedido-card">
                    <div class="pedido-header">
                        <span class="pedido-id">Pedido #${pedido.id}</span>
                        <span class="pedido-status ${getStatusClass(pedido.status)}">${pedido.status}</span>
                    </div>
                    <div class="pedido-info">
                        <p><strong>Cliente:</strong> ${pedido.usuario_nome} (${pedido.usuario_email})</p>
                        <p><strong>Data:</strong> ${formatDate(pedido.data_pedido)}</p>
                        <p><strong>Endereço:</strong> ${pedido.endereco_completo}</p>
                        <p><strong>Método de Pagamento:</strong> ${pedido.metodo_pagamento || 'Não informado'}</p>
                        <p><strong>Total:</strong> ${formatCurrency(pedido.valor_total)}</p>
                    </div>
                    <div class="pedido-items">
                        <h4>Itens do Pedido:</h4>
                        ${pedido.itens.map(item => `
                            <div class="pedido-item">
                                <span>${item.produto_nome} x${item.quantidade}</span>
                                <span>${formatCurrency(item.preco_unitario * item.quantidade)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="pedido-actions">
                        ${pedido.status.toLowerCase() === 'pendente' ? `
                            <button class="btn-action btn-processar" onclick="atualizarStatus(${pedido.id}, 'Em Processamento')">
                                Processar Pedido
                            </button>
                            <button class="btn-action btn-processar" onclick="atualizarStatus(${pedido.id}, 'Enviado')">
                                Marcar como Enviado
                            </button>
                            <button class="btn-action btn-processar" onclick="atualizarStatus(${pedido.id}, 'Entregue')">
                                Marcar como Entregue
                            </button>
                        ` : ''}
                        ${pedido.status.toLowerCase() === 'em processamento' ? `
                            <button class="btn-action btn-processar" onclick="atualizarStatus(${pedido.id}, 'Enviado')">
                                Marcar como Enviado
                            </button>
                            <button class="btn-action btn-processar" onclick="atualizarStatus(${pedido.id}, 'Entregue')">
                                Marcar como Entregue
                            </button>
                        ` : ''}
                        ${pedido.status.toLowerCase() === 'enviado' ? `
                            <button class="btn-action btn-processar" onclick="atualizarStatus(${pedido.id}, 'Entregue')">
                                Marcar como Entregue
                            </button>
                        ` : ''}
                        ${pedido.status.toLowerCase() !== 'cancelado' && pedido.status.toLowerCase() !== 'entregue' ? `
                            <button class="btn-action btn-cancelar" onclick="atualizarStatus(${pedido.id}, 'Cancelado')">
                                Cancelar Pedido
                            </button>
                        ` : ''}
                    </div>
                </div>
            `).join('');

        } catch (error) {
            console.error('Erro ao carregar pedidos:', error);
            pedidosLista.innerHTML = `<p style="color: #e74c3c; text-align: center; padding: 2rem;">
                Erro ao carregar pedidos: ${error.message}<br>
                <small>Verifique se o servidor está rodando e se você está logado.</small>
            </p>`;
        }
    }

    // Atualizar Status do Pedido
    window.atualizarStatus = async function(pedidoId, novoStatus) {
        if (!confirm(`Confirma a alteração do status para "${novoStatus}"?`)) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/admin/pedidos/${pedidoId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: novoStatus })
            });

            if (!response.ok) {
                throw new Error('Erro ao atualizar status.');
            }

            alert('Status atualizado com sucesso!');
            loadPedidos(filterStatus.value);
        } catch (error) {
            console.error('Erro ao atualizar status:', error);
            alert('Erro ao atualizar status do pedido.');
        }
    };

    // Filtro de status
    filterStatus.addEventListener('change', () => {
        loadPedidos(filterStatus.value);
    });

    // Carregar Estoque
    async function loadEstoque() {
        try {
            const response = await fetch('http://localhost:3000/api/produtos');

            if (!response.ok) {
                throw new Error('Erro ao carregar produtos.');
            }

            const produtos = await response.json();

            estoqueLista.innerHTML = produtos.map(produto => `
                <div class="estoque-card">
                    <h3>${produto.nome}</h3>
                    <p class="estoque-quantidade">${produto.estoque}</p>
                    <p style="color: #6b7280; font-size: 0.875rem;">unidades</p>
                    ${produto.estoque < 10 ? '<p class="estoque-alerta">⚠️ Estoque Baixo</p>' : ''}
                    <p class="estoque-preco">${formatCurrency(produto.preco)}</p>
                    <div class="estoque-actions">
                        <input type="number" class="estoque-input" id="estoque-${produto.id}" 
                               placeholder="Qtd" min="0" value="${produto.estoque}">
                        <button class="btn-atualizar-estoque" onclick="atualizarEstoque(${produto.id})">
                            Atualizar
                        </button>
                    </div>
                </div>
            `).join('');

        } catch (error) {
            console.error('Erro ao carregar estoque:', error);
            estoqueLista.innerHTML = '<p style="color: #e74c3c; text-align: center; padding: 2rem;">Erro ao carregar estoque.</p>';
        }
    }

    // Atualizar Estoque
    window.atualizarEstoque = async function(produtoId) {
        const input = document.getElementById(`estoque-${produtoId}`);
        const novoEstoque = parseInt(input.value);

        if (isNaN(novoEstoque) || novoEstoque < 0) {
            alert('Digite uma quantidade válida.');
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/admin/produtos/${produtoId}/estoque`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ estoque: novoEstoque })
            });

            if (!response.ok) {
                throw new Error('Erro ao atualizar estoque.');
            }

            alert('Estoque atualizado com sucesso!');
            loadEstoque();
        } catch (error) {
            console.error('Erro ao atualizar estoque:', error);
            alert('Erro ao atualizar estoque.');
        }
    };

    // Carregar Estatísticas
    async function loadEstatisticas() {
        try {
            const response = await fetch('http://localhost:3000/api/admin/estatisticas', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                throw new Error('Erro ao carregar estatísticas.');
            }

            const stats = await response.json();

            document.getElementById('total-pedidos').textContent = stats.totalPedidos;
            document.getElementById('receita-total').textContent = formatCurrency(stats.receitaTotal);
            document.getElementById('produtos-estoque').textContent = stats.totalProdutos;
            document.getElementById('baixo-estoque').textContent = stats.baixoEstoque;

        } catch (error) {
            console.error('Erro ao carregar estatísticas:', error);
        }
    }

    // Carrega pedidos inicialmente
    loadPedidos();
});
