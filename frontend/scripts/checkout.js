document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

    // Se não estiver logado ou o carrinho estiver vazio, redireciona
    if (!token || carrinho.length === 0) {
        alert('Você precisa estar logado e ter itens no carrinho para finalizar a compra.');
        window.location.href = 'index.html';
        return;
    }

    // Elementos DOM
    const itensResumo = document.getElementById('itens-resumo');
    const subtotalCheckout = document.getElementById('subtotal-checkout');
    const freteCheckout = document.getElementById('frete-checkout');
    const totalCheckout = document.getElementById('total-checkout');
    
    const enderecosSelect = document.getElementById('enderecos-select');
    const usarEnderecoBtn = document.getElementById('usar-endereco-btn');
    const salvarEnderecoBtn = document.getElementById('salvar-endereco-btn');
    const ruaNovo = document.getElementById('rua-novo');
    const numeroNovo = document.getElementById('numero-novo');
    const complementoNovo = document.getElementById('complemento-novo');
    const bairroNovo = document.getElementById('bairro-novo');
    const cidadeNovo = document.getElementById('cidade-novo');
    const estadoNovo = document.getElementById('estado-novo');
    
    const cepNovo = document.getElementById('cep-novo');
    const calcularFreteBtn = document.getElementById('calcular-frete-btn');
    const freteResultado = document.getElementById('frete-resultado');
    const freteValor = document.getElementById('frete-valor');
    const fretePrazo = document.getElementById('frete-prazo');
    const freteGratisMessage = document.getElementById('frete-gratis-message');
    
    const confirmarPedidoBtn = document.getElementById('confirmar-pedido-btn');
    const messageP = document.getElementById('checkout-message');
    const paymentMethodSelect = document.getElementById('metodo-pagamento-select');

    // Variáveis de estado
    let subtotal = 0;
    let shippingInfo = null;
    let selectedAddress = null;
    let selectedPaymentMethod = '';

    // Função para formatar CEP
    function formatCEP(cep) {
        return cep.replace(/\D/g, '').replace(/(\d{5})(\d{3})/, '$1-$2');
    }

    // Função para formatar moeda
    function formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    function sanitizeCEP(cep) {
        return cep ? cep.replace(/\D/g, '') : '';
    }

    function buildAddressLabel(endereco) {
        const numeroTexto = endereco.numero ? endereco.numero : 'S/N';
        const complementoTexto = endereco.complemento ? `, ${endereco.complemento}` : '';
        const cepLimpo = sanitizeCEP(endereco.cep);
        const cepFormatado = cepLimpo ? formatCEP(cepLimpo) : '';

        return `${endereco.rua}, ${numeroTexto}${complementoTexto} - ${endereco.bairro}, ${endereco.cidade}/${endereco.estado} - ${cepFormatado}`;
    }

    // Função para atualizar totais
    function updateTotals() {
        subtotalCheckout.textContent = formatCurrency(subtotal);
        
        if (shippingInfo) {
            freteCheckout.textContent = shippingInfo.formattedCost;
            totalCheckout.textContent = formatCurrency(subtotal + shippingInfo.finalCost);
        } else {
            freteCheckout.textContent = 'R$ 0,00';
            totalCheckout.textContent = formatCurrency(subtotal);
        }
        
        // Habilitar botão apenas se tiver frete calculado e endereço selecionado
        updateConfirmButton();
    }

    // Função para atualizar estado do botão de confirmar
    function updateConfirmButton() {
        const hasShipping = shippingInfo && shippingInfo.finalCost !== undefined;
        const hasAddress = selectedAddress !== null;
        const paymentRequired = Boolean(paymentMethodSelect);
        const hasPayment = !paymentRequired || Boolean(selectedPaymentMethod);

        confirmarPedidoBtn.disabled = !(hasShipping && hasAddress && hasPayment);

        if (!hasShipping) {
            confirmarPedidoBtn.textContent = 'Calcule o frete primeiro';
        } else if (!hasAddress) {
            confirmarPedidoBtn.textContent = 'Selecione um endereço';
        } else if (!hasPayment) {
            confirmarPedidoBtn.textContent = 'Escolha a forma de pagamento';
        } else {
            confirmarPedidoBtn.textContent = 'Confirmar Pedido';
        }
    }

    // Função para preencher resumo do carrinho
    function fillCartSummary() {
        itensResumo.innerHTML = '';
        subtotal = 0;

        carrinho.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'item-carrinho';
            itemDiv.innerHTML = `
                <div class="item-info">
                    <span>${item.nome}</span>
                    <span>${formatCurrency(parseFloat(item.preco) * item.quantidade)}</span>
                </div>
                <div class="item-controles">
                    <span>Qtd: ${item.quantidade}</span>
                </div>
            `;
            itensResumo.appendChild(itemDiv);
            
            subtotal += parseFloat(item.preco) * item.quantidade;
        });

        updateTotals();
    }

    // Função para calcular frete
    async function calculateShipping(cep) {
        if (!cep) {
            alert('Por favor, digite um CEP válido.');
            return;
        }

        const itemCount = carrinho.reduce((total, item) => total + item.quantidade, 0);

        try {
            shippingInfo = window.shippingCalculator.getShippingInfo(cep, itemCount, subtotal);
            
            if (shippingInfo.error) {
                throw new Error(shippingInfo.error);
            }

            // Mostrar resultado
            freteResultado.classList.remove('hidden');
            freteValor.textContent = shippingInfo.formattedCost;
            fretePrazo.textContent = shippingInfo.deliveryText;

            // Mostrar/ocultar mensagem de frete grátis
            if (shippingInfo.freeShipping) {
                freteGratisMessage.classList.remove('hidden');
            } else {
                freteGratisMessage.classList.add('hidden');
            }

            updateTotals();

            return shippingInfo;

        } catch (error) {
            alert(error.message);
            return null;
        }
    }

    // Função para buscar endereços do usuário
    async function loadUserAddresses() {
        try {
            const response = await fetch('http://localhost:3000/api/enderecos', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const enderecos = await response.json();

            enderecosSelect.innerHTML = '<option value="">Selecione um endereço</option>';
            
            if (enderecos.length > 0) {
                enderecos.forEach(end => {
                    const cepLimpo = sanitizeCEP(end.cep);
                    const option = document.createElement('option');
                    option.value = end.id;
                    option.dataset.cep = cepLimpo;
                    option.textContent = buildAddressLabel({
                        rua: end.rua,
                        numero: end.numero,
                        complemento: end.complemento,
                        bairro: end.bairro,
                        cidade: end.cidade,
                        estado: end.estado,
                        cep: cepLimpo
                    });
                    enderecosSelect.appendChild(option);
                });
            } else {
                enderecosSelect.innerHTML = '<option value="">Você não tem endereços cadastrados</option>';
            }
        } catch (error) {
            console.error('Erro ao buscar endereços:', error);
            messageP.textContent = 'Erro ao carregar seus endereços.';
            messageP.className = 'feedback error';
        }
    }

    // Event Listeners
    
    // Formatação do CEP
    cepNovo.addEventListener('input', (event) => {
        const value = event.target.value.replace(/\D/g, '');
        event.target.value = formatCEP(value);
    });

    // Cálculo de frete por CEP
    calcularFreteBtn.addEventListener('click', () => {
        calculateShipping(cepNovo.value);
    });

    cepNovo.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            calculateShipping(cepNovo.value);
        }
    });

    // Seleção de endereço cadastrado
    enderecosSelect.addEventListener('change', (event) => {
        const selectedOption = event.target.options[event.target.selectedIndex];
        const enderecoId = event.target.value;
        
        if (enderecoId) {
            const cep = selectedOption.getAttribute('data-cep');
            selectedAddress = { id: enderecoId, cep: cep };
            usarEnderecoBtn.disabled = false;
            
            // Calcular frete automaticamente para endereço selecionado
            if (cep) {
                calculateShipping(cep);
            }
        } else {
            selectedAddress = null;
            usarEnderecoBtn.disabled = true;
        }
        
        updateConfirmButton();
    });

    // Usar endereço selecionado
    usarEnderecoBtn.addEventListener('click', () => {
        if (selectedAddress && selectedAddress.cep) {
            calculateShipping(selectedAddress.cep);
            messageP.textContent = 'Endereço selecionado com sucesso!';
            messageP.className = 'feedback success';
        }
    });

    // Confirmação do pedido
    confirmarPedidoBtn.addEventListener('click', async () => {
        const paymentRequired = Boolean(paymentMethodSelect);

        if (!shippingInfo || !selectedAddress || (paymentRequired && !selectedPaymentMethod)) {
            const missingSteps = [];

            if (!shippingInfo) missingSteps.push('calcule o frete');
            if (!selectedAddress) missingSteps.push('selecione um endereço');
            if (paymentRequired && !selectedPaymentMethod) missingSteps.push('escolha a forma de pagamento');

            let reminder = missingSteps[0];
            if (missingSteps.length > 1) {
                reminder = `${missingSteps.slice(0, -1).join(', ')} e ${missingSteps[missingSteps.length - 1]}`;
            }

            alert(`Por favor, ${reminder} antes de confirmar o pedido.`);
            return;
        }

        const itensPedido = carrinho.map(item => ({
            produto_id: item.id,
            quantidade: item.quantidade
        }));

        try {
            confirmarPedidoBtn.disabled = true;
            confirmarPedidoBtn.textContent = 'Processando...';
            messageP.textContent = '';
            messageP.className = 'feedback';

            const response = await fetch('http://localhost:3000/api/pedidos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    endereco_id: parseInt(selectedAddress.id),
                    itens: itensPedido,
                    frete: shippingInfo.finalCost,
                    total: subtotal + shippingInfo.finalCost,
                    metodo_pagamento: selectedPaymentMethod
                })
            });

            const data = await response.json();

            if (response.ok) {
                messageP.textContent = 'Pedido realizado com sucesso!';
                messageP.className = 'feedback success';
                
                // Limpar carrinho e redirecionar após delay
                setTimeout(() => {
                    localStorage.removeItem('carrinho');
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                throw new Error(data.details || data.error || 'Não foi possível finalizar o pedido.');
            }
        } catch (error) {
            console.error('Erro ao finalizar pedido:', error);
            messageP.textContent = `Erro: ${error.message}`;
            messageP.className = 'feedback error';
            
            confirmarPedidoBtn.disabled = false;
            confirmarPedidoBtn.textContent = 'Confirmar Pedido';
            updateConfirmButton();
        }
    });

    if (salvarEnderecoBtn) {
        salvarEnderecoBtn.addEventListener('click', async () => {
            const cepLimpo = sanitizeCEP(cepNovo.value);
            const ruaValor = ruaNovo.value.trim();
            const numeroValor = numeroNovo.value.trim();
            const complementoValor = complementoNovo.value.trim();
            const bairroValor = bairroNovo.value.trim();
            const cidadeValor = cidadeNovo.value.trim();
            const estadoValor = estadoNovo.value.trim().toUpperCase();

            if (cepLimpo.length !== 8) {
                messageP.textContent = 'Informe um CEP válido com 8 dígitos para salvar o endereço.';
                messageP.className = 'feedback error';
                cepNovo.focus();
                return;
            }

            if (!ruaValor || !bairroValor || !cidadeValor || !estadoValor) {
                messageP.textContent = 'Preencha rua, bairro, cidade e estado antes de salvar o endereço.';
                messageP.className = 'feedback error';
                return;
            }

            try {
                salvarEnderecoBtn.disabled = true;
                salvarEnderecoBtn.textContent = 'Salvando...';
                messageP.textContent = '';
                messageP.className = 'feedback';

                const response = await fetch('http://localhost:3000/api/enderecos', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        rua: ruaValor,
                        numero: numeroValor || null,
                        complemento: complementoValor || null,
                        bairro: bairroValor,
                        cidade: cidadeValor,
                        estado: estadoValor,
                        cep: cepLimpo
                    })
                });

                const novoEndereco = await response.json();

                if (!response.ok) {
                    throw new Error(novoEndereco.error || 'Não foi possível salvar o endereço.');
                }

                const cepEnderecoLimpo = sanitizeCEP(novoEndereco.cep) || cepLimpo;
                const option = document.createElement('option');
                option.value = novoEndereco.id;
                option.dataset.cep = cepEnderecoLimpo;
                option.textContent = buildAddressLabel({
                    rua: novoEndereco.rua || ruaValor,
                    numero: novoEndereco.numero || numeroValor,
                    complemento: novoEndereco.complemento || complementoValor,
                    bairro: novoEndereco.bairro || bairroValor,
                    cidade: novoEndereco.cidade || cidadeValor,
                    estado: novoEndereco.estado || estadoValor,
                    cep: cepEnderecoLimpo
                });

                const firstOption = enderecosSelect.options[0];
                if (firstOption && firstOption.value === '') {
                    firstOption.textContent = 'Selecione um endereço';
                }

                enderecosSelect.appendChild(option);
                enderecosSelect.value = String(novoEndereco.id);

                selectedAddress = { id: String(novoEndereco.id), cep: cepEnderecoLimpo };
                usarEnderecoBtn.disabled = false;

                cepNovo.value = formatCEP(cepEnderecoLimpo);

                numeroNovo.value = novoEndereco.numero || numeroValor;
                complementoNovo.value = novoEndereco.complemento || complementoValor;
                bairroNovo.value = novoEndereco.bairro || bairroValor;
                cidadeNovo.value = novoEndereco.cidade || cidadeValor;
                estadoNovo.value = (novoEndereco.estado || estadoValor).toUpperCase();

                const freteAtualizado = await calculateShipping(cepEnderecoLimpo);

                if (!freteAtualizado) {
                    updateConfirmButton();
                    messageP.textContent = 'Endereço salvo, mas não foi possível calcular o frete. Verifique o CEP informado.';
                    messageP.className = 'feedback error';
                    return;
                }

                messageP.textContent = 'Endereço salvo e selecionado com sucesso!';
                messageP.className = 'feedback success';

                updateConfirmButton();
            } catch (error) {
                console.error('Erro ao salvar endereço:', error);
                messageP.textContent = `Erro ao salvar endereço: ${error.message}`;
                messageP.className = 'feedback error';
            } finally {
                salvarEnderecoBtn.disabled = false;
                salvarEnderecoBtn.textContent = 'Salvar e usar este endereço';
            }
        });
    }

    // Inicialização
    if (paymentMethodSelect) {
        paymentMethodSelect.addEventListener('change', (event) => {
            selectedPaymentMethod = event.target.value;

            if (messageP.classList.contains('error') && messageP.textContent.toLowerCase().includes('método de pagamento')) {
                messageP.textContent = '';
                messageP.className = 'feedback';
            }

            updateConfirmButton();
        });
    }

    fillCartSummary();
    loadUserAddresses();
    updateConfirmButton();
});