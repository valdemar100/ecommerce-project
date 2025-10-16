document.addEventListener('DOMContentLoaded', () => {
    const productListContainer = document.getElementById('lista-produtos');
    const cartItemsContainer = document.getElementById('itens-carrinho');
    const cartTotalSpan = document.getElementById('total-carrinho');
    const cartCountSpan = document.getElementById('contagem-carrinho');
    const carrinhoIcon = document.getElementById('carrinho-icone');
    const modalCarrinho = document.getElementById('modal-carrinho');
    const modalOverlay = document.getElementById('modal-overlay');
    const modalClose = document.getElementById('modal-close');
    
    // Elementos do frete
    const shippingSection = document.getElementById('shipping-section');
    const cepInput = document.getElementById('cep-input');
    const calculateShippingBtn = document.getElementById('calculate-shipping-btn');
    const shippingResult = document.getElementById('shipping-result');
    const shippingCost = document.getElementById('shipping-cost');
    const deliveryTime = document.getElementById('delivery-time');
    const freeShippingMessage = document.getElementById('free-shipping-message');
    const shippingTotal = document.getElementById('shipping-total');
    const subtotalCarrinho = document.getElementById('subtotal-carrinho');
    
    let currentShippingInfo = null;

    // Carrega o carrinho do localStorage. Usaremos a chave 'carrinho' que o checkout.js espera.
    let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    let todosOsProdutos = [];

    // Função para carregar os produtos da API
    async function carregarProdutos() {
        try {
            const response = await fetch('http://localhost:3000/api/produtos');
            if (!response.ok) throw new Error(`Erro HTTP! Status: ${response.status}`);
            todosOsProdutos = await response.json();
            exibirProdutos(todosOsProdutos);
        } catch (error) {
            console.error("Não foi possível carregar os produtos:", error);
            productListContainer.innerHTML = "<p>Erro ao carregar os produtos.</p>";
        }
    }

    // Função para exibir os produtos na tela
    function exibirProdutos(produtos) {
        productListContainer.innerHTML = '';
        produtos.forEach(produto => {
            const card = document.createElement('div');
            card.className = 'produto-card';
            card.innerHTML = `
                <img src="${produto.imagem}" alt="${produto.nome}" class="produto-imagem">
                <h3>${produto.nome}</h3>
                <p class="produto-preco">R$ ${parseFloat(produto.preco).toFixed(2).replace('.', ',')}</p>
                <button class="add-carrinho-btn" data-id="${produto.id}">Adicionar ao Carrinho</button>
            `;
            productListContainer.appendChild(card);
        });
    }

    // --- LÓGICA DO CARRINHO ---
    productListContainer.addEventListener('click', (event) => {
        if (event.target.classList.contains('add-carrinho-btn')) {
            const produtoId = parseInt(event.target.getAttribute('data-id'));
            adicionarAoCarrinho(produtoId);
        }
    });
    
    cartItemsContainer.addEventListener('click', (event) => {
        const target = event.target;
        if(target.classList.contains('acao-carrinho')) {
            const produtoId = parseInt(target.getAttribute('data-id'));
            const acao = target.getAttribute('data-acao');
            if(acao === 'aumentar') adicionarAoCarrinho(produtoId);
            if (acao === 'diminuir') diminuirQuantidade(produtoId);
            if (acao === 'remover') removerDoCarrinho(produtoId);
        }
    });

    function adicionarAoCarrinho(id) {
        const itemExistente = carrinho.find(item => item.id === id);
        if (itemExistente) {
            itemExistente.quantidade++;
        } else {
            const produtoParaAdicionar = todosOsProdutos.find(p => p.id === id);
            if (produtoParaAdicionar) {
                carrinho.push({ ...produtoParaAdicionar, quantidade: 1 });
            }
        }
        atualizarCarrinho();
    }
    
    function diminuirQuantidade(id) {
        const itemExistente = carrinho.find(item => item.id === id);
        if(itemExistente && itemExistente.quantidade > 1) {
            itemExistente.quantidade--;
        } else {
            removerDoCarrinho(id);
        }
        atualizarCarrinho();
    }

    function removerDoCarrinho(id) {
        carrinho = carrinho.filter(item => item.id !== id);
        atualizarCarrinho();
    }
    
    // Função para atualizar a exibição do carrinho
    function atualizarCarrinho() {
        cartItemsContainer.innerHTML = '';
        let total = 0;
        let contagemItens = 0;

        if (carrinho.length === 0) {
            cartItemsContainer.innerHTML = '<p>Seu carrinho está vazio.</p>';
            shippingSection.classList.add('hidden');
        } else {
            carrinho.forEach(item => {
                const itemCarrinhoDiv = document.createElement('div');
                itemCarrinhoDiv.className = 'item-carrinho';
                itemCarrinhoDiv.innerHTML = `
                    <div class="item-info">
                        <span>${item.nome}</span>
                        <span>R$ ${(parseFloat(item.preco) * item.quantidade).toFixed(2).replace('.', ',')}</span>
                    </div>
                    <div class="item-controles">
                        <button class="acao-carrinho" data-id="${item.id}" data-acao="diminuir">-</button>
                        <span>${item.quantidade}</span>
                        <button class="acao-carrinho" data-id="${item.id}" data-acao="aumentar">+</button>
                        <button class="acao-carrinho btn-remover" data-id="${item.id}" data-acao="remover">&times;</button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemCarrinhoDiv);
                
                total += parseFloat(item.preco) * item.quantidade;
                contagemItens += item.quantidade;
            });
            
            // Mostrar seção de frete se houver itens
            shippingSection.classList.remove('hidden');
        }

        // Atualizar totais
        subtotalCarrinho.textContent = total.toFixed(2).replace('.', ',');
        cartCountSpan.textContent = contagemItens;
        
        // Recalcular total com frete se houver
        updateTotalWithShipping(total);

        // Salva o carrinho no localStorage toda vez que ele é atualizado
        localStorage.setItem('carrinho', JSON.stringify(carrinho));
    }

    // Função para atualizar total com frete
    function updateTotalWithShipping(subtotal) {
        const shippingCostValue = currentShippingInfo ? currentShippingInfo.finalCost : 0;
        const totalWithShipping = subtotal + shippingCostValue;
        
        cartTotalSpan.textContent = totalWithShipping.toFixed(2).replace('.', ',');
        shippingTotal.textContent = shippingCostValue > 0 ? 
            `R$ ${shippingCostValue.toFixed(2).replace('.', ',')}` : 'R$ 0,00';
    }

    // Função para formatar CEP
    function formatCEP(cep) {
        return cep.replace(/\D/g, '').replace(/(\d{5})(\d{3})/, '$1-$2');
    }

    // Função para calcular frete
    function calculateShipping() {
        const cep = cepInput.value.trim();
        
        if (!cep) {
            alert('Por favor, digite um CEP válido.');
            return;
        }

        const itemCount = carrinho.reduce((total, item) => total + item.quantidade, 0);
        const subtotal = carrinho.reduce((total, item) => total + (parseFloat(item.preco) * item.quantidade), 0);

        try {
            currentShippingInfo = window.shippingCalculator.getShippingInfo(cep, itemCount, subtotal);
            
            if (currentShippingInfo.error) {
                throw new Error(currentShippingInfo.error);
            }

            // Mostrar resultado
            shippingResult.classList.remove('hidden');
            shippingCost.textContent = currentShippingInfo.formattedCost;
            deliveryTime.textContent = currentShippingInfo.deliveryText;

            // Mostrar/ocultar mensagem de frete grátis
            if (currentShippingInfo.freeShipping) {
                freeShippingMessage.classList.remove('hidden');
            } else {
                freeShippingMessage.classList.add('hidden');
            }

            // Atualizar total
            updateTotalWithShipping(subtotal);

        } catch (error) {
            alert(error.message);
        }
    }

    // --- FUNCIONALIDADE DO MODAL ---
    function abrirModalCarrinho() {
        modalCarrinho.classList.remove('hidden');
        modalOverlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Previne scroll da página
    }

    function fecharModalCarrinho() {
        modalCarrinho.classList.add('hidden');
        modalOverlay.classList.add('hidden');
        document.body.style.overflow = 'auto'; // Restaura scroll da página
    }

    // Event listeners para abrir/fechar o modal
    carrinhoIcon.addEventListener('click', abrirModalCarrinho);
    modalClose.addEventListener('click', fecharModalCarrinho);
    modalOverlay.addEventListener('click', fecharModalCarrinho);

    // Event listeners para frete
    cepInput.addEventListener('input', (event) => {
        const value = event.target.value.replace(/\D/g, '');
        event.target.value = formatCEP(value);
    });

    cepInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            calculateShipping();
        }
    });

    calculateShippingBtn.addEventListener('click', calculateShipping);

    // Fechar modal com tecla ESC
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !modalCarrinho.classList.contains('hidden')) {
            fecharModalCarrinho();
        }
    });

    // --- INICIALIZAÇÃO ---
    carregarProdutos(); // Carrega os produtos da API
    atualizarCarrinho(); // Exibe o carrinho que foi carregado do localStorage ao abrir a página
});