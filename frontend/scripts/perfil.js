document.addEventListener('DOMContentLoaded', () => {
    // --- MISSÃO 1: O "SEGURANÇA" ---
    // Pega o token do localStorage
    const token = localStorage.getItem('token');
    const usuario = JSON.parse(localStorage.getItem('usuario'));

    // Se não houver token, o usuário não está logado. Redireciona para o login.
    if (!token) {
        alert('Você precisa estar logado para acessar esta página.');
        window.location.href = 'login.html';
        return; // Para a execução do script
    }

    // --- MISSÃO 2: SER "AMIGÁVEL" ---
    // Exibe o nome do usuário na página
    const userNameSpan = document.getElementById('user-name');
    if (userNameSpan && usuario) {
        userNameSpan.textContent = usuario.nome;
    }

    // --- ATUALIZAR DADOS DO USUÁRIO ---
    const userDataForm = document.getElementById('user-data-form');
    const userMessageP = document.getElementById('user-message');
    const nomeInput = document.getElementById('nome');
    const emailInput = document.getElementById('email');

    // Preenche os campos com os dados atuais
    if (usuario) {
        nomeInput.value = usuario.nome;
        emailInput.value = usuario.email;
    }

    if (userDataForm) {
        userDataForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const novoNome = nomeInput.value.trim();
            const novoEmail = emailInput.value.trim();

            userMessageP.textContent = '';
            userMessageP.className = 'feedback';

            try {
                const response = await fetch('http://localhost:3000/api/usuarios/atualizar', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        nome: novoNome,
                        email: novoEmail
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    userMessageP.textContent = 'Dados atualizados com sucesso!';
                    userMessageP.className = 'feedback success';
                    
                    // Atualiza localStorage
                    const usuarioAtualizado = {
                        id: usuario.id,
                        nome: data.usuario.nome,
                        email: data.usuario.email
                    };
                    localStorage.setItem('usuario', JSON.stringify(usuarioAtualizado));
                    
                    // Atualiza o nome exibido
                    if (userNameSpan) {
                        userNameSpan.textContent = data.usuario.nome;
                    }
                } else {
                    throw new Error(data.error || 'Não foi possível atualizar os dados.');
                }
            } catch (error) {
                userMessageP.textContent = error.message;
                userMessageP.className = 'feedback error';
            }
        });
    }

    // --- ALTERAR SENHA ---
    const passwordForm = document.getElementById('password-form');
    const passwordMessageP = document.getElementById('password-message');

    if (passwordForm) {
        passwordForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const senhaAtual = document.getElementById('senha-atual').value;
            const novaSenha = document.getElementById('nova-senha').value;
            const confirmarSenha = document.getElementById('confirmar-senha').value;

            passwordMessageP.textContent = '';
            passwordMessageP.className = 'feedback';

            if (novaSenha !== confirmarSenha) {
                passwordMessageP.textContent = 'As senhas não coincidem.';
                passwordMessageP.className = 'feedback error';
                return;
            }

            if (novaSenha.length < 6) {
                passwordMessageP.textContent = 'A nova senha deve ter pelo menos 6 caracteres.';
                passwordMessageP.className = 'feedback error';
                return;
            }

            try {
                const response = await fetch('http://localhost:3000/api/usuarios/alterar-senha', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        senhaAtual: senhaAtual,
                        novaSenha: novaSenha
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    passwordMessageP.textContent = 'Senha alterada com sucesso!';
                    passwordMessageP.className = 'feedback success';
                    passwordForm.reset();
                } else {
                    throw new Error(data.error || 'Não foi possível alterar a senha.');
                }
            } catch (error) {
                passwordMessageP.textContent = error.message;
                passwordMessageP.className = 'feedback error';
            }
        });
    }

    // --- MISSÃO 3: SER "FUNCIONAL" ---
    // Pega as referências do formulário de endereço
    const addressForm = document.getElementById('address-form');
    const addressMessageP = document.getElementById('address-message');

    if (addressForm) {
        addressForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            // Pega todos os dados do formulário
            const endereco = {
                rua: document.getElementById('rua').value,
                numero: document.getElementById('numero').value,
                complemento: document.getElementById('complemento').value,
                bairro: document.getElementById('bairro').value,
                cidade: document.getElementById('cidade').value,
                estado: document.getElementById('estado').value,
                cep: document.getElementById('cep').value,
            };
            
            addressMessageP.textContent = '';
            addressMessageP.className = 'feedback';

            try {
                // Faz a requisição para o back-end, enviando o token para autenticação
                const response = await fetch('http://localhost:3000/api/enderecos', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        // AQUI USAMOS O TOKEN!
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(endereco)
                });

                const data = await response.json();

                if (response.ok) {
                    addressMessageP.textContent = 'Endereço salvo com sucesso!';
                    addressMessageP.className = 'feedback success';
                    addressForm.reset(); // Limpa o formulário
                    loadAddresses(); // Recarrega a lista de endereços
                } else {
                    throw new Error(data.error || 'Não foi possível salvar o endereço.');
                }

            } catch (error) {
                addressMessageP.textContent = error.message;
                addressMessageP.className = 'feedback error';
            }
        });
    }

    // --- CARREGAR E EXIBIR ENDEREÇOS ---
    const enderecosContainer = document.getElementById('enderecos-container');

    async function loadAddresses() {
        if (!enderecosContainer) return;

        try {
            const response = await fetch('http://localhost:3000/api/enderecos', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const enderecos = await response.json();

            if (!response.ok) {
                throw new Error('Erro ao carregar endereços.');
            }

            if (enderecos.length === 0) {
                enderecosContainer.innerHTML = '<p style="color: #6b7280;">Você ainda não cadastrou nenhum endereço.</p>';
                return;
            }

            enderecosContainer.innerHTML = enderecos.map(end => {
                const numero = end.numero || 'S/N';
                const complemento = end.complemento ? `, ${end.complemento}` : '';
                
                return `
                    <div class="endereco-item">
                        <div class="endereco-info">
                            <strong>${end.rua}, ${numero}${complemento}</strong>
                            <p>${end.bairro} - ${end.cidade}/${end.estado}</p>
                            <p>CEP: ${formatCEP(end.cep)}</p>
                        </div>
                        <button class="btn-delete-address" data-id="${end.id}">Excluir</button>
                    </div>
                `;
            }).join('');

            // Adiciona eventos de exclusão
            const deleteButtons = enderecosContainer.querySelectorAll('.btn-delete-address');
            deleteButtons.forEach(btn => {
                btn.addEventListener('click', () => deleteAddress(btn.dataset.id));
            });

        } catch (error) {
            enderecosContainer.innerHTML = '<p style="color: #e74c3c;">Erro ao carregar endereços.</p>';
            console.error('Erro ao carregar endereços:', error);
        }
    }

    // Função para formatar CEP
    function formatCEP(cep) {
        const cleanCEP = cep.replace(/\D/g, '');
        return cleanCEP.replace(/(\d{5})(\d{3})/, '$1-$2');
    }

    // Função para excluir endereço
    async function deleteAddress(enderecoId) {
        if (!confirm('Tem certeza que deseja excluir este endereço?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/enderecos/${enderecoId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                loadAddresses(); // Recarrega a lista
                if (addressMessageP) {
                    addressMessageP.textContent = 'Endereço excluído com sucesso!';
                    addressMessageP.className = 'feedback success';
                }
            } else {
                throw new Error('Não foi possível excluir o endereço.');
            }
        } catch (error) {
            if (addressMessageP) {
                addressMessageP.textContent = error.message;
                addressMessageP.className = 'feedback error';
            }
        }
    }

    // Carrega os endereços ao iniciar
    loadAddresses();

});