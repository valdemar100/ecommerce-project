document.addEventListener('DOMContentLoaded', () => {

    // --- LÓGICA DE LOGIN ---
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const email = document.getElementById('email').value;
            const senha = document.getElementById('senha').value;
            const errorMessage = document.getElementById('error-message');
            errorMessage.textContent = '';

            try {
                const response = await fetch('http://localhost:3000/api/usuarios/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, senha })
                });
                const data = await response.json();
                if (response.ok) {
                    // --- MUDANÇA IMPORTANTE AQUI ---
                    // 1. Salva o token e os dados do usuário no localStorage
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('usuario', JSON.stringify(data.usuario));

                    // Mostrar mensagem de sucesso
                    errorMessage.textContent = 'Login realizado com sucesso! Redirecionando...';
                    errorMessage.className = 'success';
                    
                    // Redirecionar após um breve delay
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1500); 
                } else {
                    throw new Error(data.error || 'Não foi possível fazer o login.');
                }
            } catch (error) {
                // Traduzir mensagens de erro para português
                let mensagemErro = error.message;
                if (mensagemErro.includes('Failed to fetch')) {
                    mensagemErro = 'Erro de conexão. Verifique sua internet e tente novamente.';
                } else if (mensagemErro.includes('NetworkError')) {
                    mensagemErro = 'Erro de rede. Tente novamente em alguns instantes.';
                } else if (mensagemErro.includes('timeout')) {
                    mensagemErro = 'Tempo limite esgotado. Tente novamente.';
                }
                errorMessage.textContent = mensagemErro;
                errorMessage.className = 'error';
            }
        });
    }

    // --- LÓGICA DE REGISTRO (sem alteração) ---
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const nome = document.getElementById('nome').value;
            const email = document.getElementById('email').value;
            const senha = document.getElementById('senha').value;
            const errorMessage = document.getElementById('error-message');
            errorMessage.textContent = '';

            try {
                const response = await fetch('http://localhost:3000/api/usuarios/registrar', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ nome, email, senha })
                });
                const data = await response.json();
                if (response.ok) {
                    // Mostrar mensagem de sucesso
                    errorMessage.textContent = 'Conta criada com sucesso! Redirecionando para o login...';
                    errorMessage.className = 'success';
                    
                    // Redirecionar após um breve delay
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1500);
                } else {
                    throw new Error(data.error || 'Não foi possível criar a conta.');
                }
            } catch (error) {
                // Traduzir mensagens de erro para português
                let mensagemErro = error.message;
                if (mensagemErro.includes('Failed to fetch')) {
                    mensagemErro = 'Erro de conexão. Verifique sua internet e tente novamente.';
                } else if (mensagemErro.includes('NetworkError')) {
                    mensagemErro = 'Erro de rede. Tente novamente em alguns instantes.';
                } else if (mensagemErro.includes('timeout')) {
                    mensagemErro = 'Tempo limite esgotado. Tente novamente.';
                }
                errorMessage.textContent = mensagemErro;
                errorMessage.className = 'error';
            }
        });
    }
});