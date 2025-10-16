// Script para gerenciar o header dinamicamente em todas as páginas
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    
    // Seleciona o nav no header
    const nav = document.querySelector('header nav');
    
    if (!nav) return;
    
    // Remove links de Login se existirem
    const loginLink = nav.querySelector('a[href="login.html"]');
    if (loginLink) {
        loginLink.remove();
    }
    
    // Se estiver logado, adiciona Perfil e Sair
    if (token && usuario) {
        // Verifica se já existe o link de perfil
        let perfilLink = nav.querySelector('a[href="perfil.html"]');
        if (!perfilLink) {
            perfilLink = document.createElement('a');
            perfilLink.href = 'perfil.html';
            perfilLink.textContent = 'Meu Perfil';
            nav.appendChild(perfilLink);
        }
        
        // Verifica se já existe o botão de sair
        let sairBtn = nav.querySelector('#logout-btn');
        if (!sairBtn) {
            sairBtn = document.createElement('button');
            sairBtn.id = 'logout-btn';
            sairBtn.className = 'header-btn';
            sairBtn.textContent = 'Sair';
            nav.appendChild(sairBtn);
            
            // Adiciona evento de logout
            sairBtn.addEventListener('click', () => {
                localStorage.removeItem('token');
                localStorage.removeItem('usuario');
                localStorage.removeItem('carrinho');
                window.location.href = 'login.html';
            });
        }
    } else {
        // Se não estiver logado, garante que existe o link de Login
        let loginLink = nav.querySelector('a[href="login.html"]');
        if (!loginLink) {
            loginLink = document.createElement('a');
            loginLink.href = 'login.html';
            loginLink.textContent = 'Login';
            nav.appendChild(loginLink);
        }
        
        // Remove Perfil e Sair se existirem
        const perfilLink = nav.querySelector('a[href="perfil.html"]');
        if (perfilLink) perfilLink.remove();
        
        const sairBtn = nav.querySelector('#logout-btn');
        if (sairBtn) sairBtn.remove();
    }
});
