const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

// --- CONFIGURAÇÕES GERAIS ---
const app = express();
const PORT = 3000;
const JWT_SECRET = 'seu-segredo-super-secreto-e-longo';

// --- MIDDLEWARES GERAIS ---
app.use(cors());
app.use(express.json());

// --- CONFIGURAÇÃO DO BANCO DE DADOS ---
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'ecommerce_db',
  password: '20032009', // Sua senha
  port: 5432,
});

// --- MIDDLEWARE DE AUTENTICAÇÃO ---
const verificarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, usuario) => {
        if (err) {
            console.error("Erro ao verificar token:", err);
            return res.sendStatus(403);
        }
        req.usuario = usuario;
        next();
    });
};

// --- DEFINIÇÃO DAS ROTAS ---
// Produtos
app.get('/api/produtos', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM produtos ORDER BY id ASC');
        res.json(rows);
    } catch (error) {
        console.error("Erro ao buscar produtos:", error);
        res.status(500).json({ error: "Erro interno no servidor." });
    }
});

// Produtos - Buscar com informação de estoque
app.get('/api/produtos/:id/estoque', async (req, res) => {
    const produtoId = req.params.id;
    try {
        const { rows } = await pool.query('SELECT id, nome, preco, estoque FROM produtos WHERE id = $1', [produtoId]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Produto não encontrado.' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error("Erro ao buscar estoque do produto:", error);
        res.status(500).json({ error: "Erro interno no servidor." });
    }
});

// Usuários - Registrar
app.post('/api/usuarios/registrar', async (req, res) => {
    const { nome, email, senha } = req.body;
    try {
        const saltRounds = 10;
        const senhaHash = await bcrypt.hash(senha, saltRounds);
        const novoUsuario = await pool.query( "INSERT INTO usuarios (nome, email, senha) VALUES ($1, $2, $3) RETURNING id, nome, email", [nome, email, senhaHash] );
        res.status(201).json(novoUsuario.rows[0]);
    } catch (error) {
        if (error.code === '23505') { return res.status(400).json({ error: 'Este email já está em uso.' }); }
        console.error("Erro ao registrar usuário:", error);
        res.status(500).json({ error: "Erro interno no servidor ao registrar." });
    }
});

// Usuários - Login
app.post('/api/usuarios/login', async (req, res) => {
    const { email, senha } = req.body;
    try {
        const resultado = await pool.query("SELECT * FROM usuarios WHERE email = $1", [email]);
        const usuario = resultado.rows[0];
        if (!usuario) { return res.status(401).json({ error: "Credenciais inválidas." }); }
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
        if (!senhaCorreta) { return res.status(401).json({ error: "Credenciais inválidas." }); }
        const token = jwt.sign({ id: usuario.id, nome: usuario.nome }, JWT_SECRET, { expiresIn: '1h' });
        res.status(200).json({ message: "Login bem-sucedido!", token: token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } });
    } catch (error) {
        console.error("Erro ao fazer login:", error);
        res.status(500).json({ error: "Erro interno no servidor ao fazer login." });
    }
});

// Endereços - Adicionar
app.post('/api/enderecos', verificarToken, async (req, res) => {
    const usuarioId = req.usuario.id; 
    const { rua, numero, complemento, bairro, cidade, estado, cep } = req.body;
    try {
        const novoEndereco = await pool.query( `INSERT INTO enderecos (usuario_id, rua, numero, complemento, bairro, cidade, estado, cep) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`, [usuarioId, rua, numero, complemento, bairro, cidade, estado, cep] );
        res.status(201).json(novoEndereco.rows[0]);
    } catch (error) {
        console.error("Erro ao adicionar endereço:", error);
        res.status(500).json({ error: "Erro interno no servidor ao adicionar endereço." });
    }
});

// Pedidos - Checkout
app.post('/api/pedidos', verificarToken, async (req, res) => {
    const { endereco_id, itens, metodo_pagamento } = req.body;
    const usuarioId = req.usuario.id;
    if (!metodo_pagamento) {
        return res.status(400).json({ error: 'Selecione um método de pagamento.' });
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        let valorTotal = 0;
        const produtosValidados = [];

        // Primeiro, valida todos os produtos e estoque
        for(const item of itens) {
            const produtoResult = await client.query('SELECT id, nome, preco, estoque FROM produtos WHERE id = $1', [item.produto_id]);
            
            if (produtoResult.rows.length === 0) {
                throw new Error(`Produto com ID ${item.produto_id} não encontrado.`);
            }
            
            const produtoDB = produtoResult.rows[0];
            
            if (produtoDB.estoque < item.quantidade) {
                throw new Error(`Estoque insuficiente para "${produtoDB.nome}". Disponível: ${produtoDB.estoque}, Solicitado: ${item.quantidade}`);
            }
            
            if (item.quantidade <= 0) {
                throw new Error(`Quantidade inválida para "${produtoDB.nome}". Deve ser maior que zero.`);
            }

            valorTotal += parseFloat(produtoDB.preco) * item.quantidade;
            produtosValidados.push({
                ...item,
                produto: produtoDB
            });
        }

        // Cria o pedido
        const pedidoResult = await client.query(
            'INSERT INTO pedidos (usuario_id, endereco_id, valor_total) VALUES ($1, $2, $3) RETURNING id',
            [usuarioId, endereco_id, valorTotal]
        );
        const pedidoId = pedidoResult.rows[0].id;

        // Insere os itens e atualiza o estoque
        for (const itemValidado of produtosValidados) {
            await client.query(
                'INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario) VALUES ($1, $2, $3, $4)',
                [pedidoId, itemValidado.produto_id, itemValidado.quantidade, itemValidado.produto.preco]
            );

            const updateResult = await client.query(
                'UPDATE produtos SET estoque = estoque - $1 WHERE id = $2 RETURNING estoque',
                [itemValidado.quantidade, itemValidado.produto_id]
            );

            console.log(`Estoque atualizado para produto ID ${itemValidado.produto_id}: ${updateResult.rows[0].estoque} unidades restantes`);
        }

        await client.query('COMMIT');
        res.status(201).json({
            message: 'Pedido realizado com sucesso!',
            pedidoId,
            valorTotal,
            metodoPagamento: metodo_pagamento
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Erro ao criar pedido:', error);
        res.status(400).json({ error: error.message });
    } finally {
        client.release();
    }
});

// Rota para BUSCAR os endereços do usuário logado
app.get('/api/enderecos', verificarToken, async (req, res) => {
  const usuarioId = req.usuario.id;
  try {
    const { rows } = await pool.query('SELECT * FROM enderecos WHERE usuario_id = $1', [usuarioId]);
    res.json(rows);
  } catch (error) {
    console.error("Erro ao buscar endereços:", error);
    res.status(500).json({ error: "Erro ao buscar endereços." });
  }
});

// Endereços - Excluir
app.delete('/api/enderecos/:id', verificarToken, async (req, res) => {
    const usuarioId = req.usuario.id;
    const enderecoId = req.params.id;
    
    try {
        // Verifica se o endereço pertence ao usuário
        const verificacao = await pool.query(
            'SELECT * FROM enderecos WHERE id = $1 AND usuario_id = $2',
            [enderecoId, usuarioId]
        );
        
        if (verificacao.rows.length === 0) {
            return res.status(404).json({ error: 'Endereço não encontrado ou não pertence ao usuário.' });
        }
        
        // Exclui o endereço
        await pool.query('DELETE FROM enderecos WHERE id = $1', [enderecoId]);
        
        res.status(200).json({ message: 'Endereço excluído com sucesso!' });
    } catch (error) {
        console.error('Erro ao excluir endereço:', error);
        res.status(500).json({ error: 'Erro interno no servidor ao excluir endereço.' });
    }
});

// Usuários - Atualizar dados (nome e email)
app.put('/api/usuarios/atualizar', verificarToken, async (req, res) => {
    const usuarioId = req.usuario.id;
    const { nome, email } = req.body;
    
    try {
        // Verifica se o email já está em uso por outro usuário
        const emailExiste = await pool.query(
            'SELECT id FROM usuarios WHERE email = $1 AND id != $2',
            [email, usuarioId]
        );
        
        if (emailExiste.rows.length > 0) {
            return res.status(400).json({ error: 'Este email já está em uso por outro usuário.' });
        }
        
        const resultado = await pool.query(
            'UPDATE usuarios SET nome = $1, email = $2 WHERE id = $3 RETURNING id, nome, email',
            [nome, email, usuarioId]
        );
        
        if (resultado.rows.length === 0) {
            return res.status(404).json({ error: 'Usuário não encontrado.' });
        }
        
        res.status(200).json({
            message: 'Dados atualizados com sucesso!',
            usuario: resultado.rows[0]
        });
    } catch (error) {
        console.error('Erro ao atualizar dados do usuário:', error);
        res.status(500).json({ error: 'Erro interno no servidor ao atualizar dados.' });
    }
});

// Usuários - Alterar senha
app.put('/api/usuarios/alterar-senha', verificarToken, async (req, res) => {
    const usuarioId = req.usuario.id;
    const { senhaAtual, novaSenha } = req.body;
    
    try {
        // Busca o usuário atual
        const resultado = await pool.query('SELECT * FROM usuarios WHERE id = $1', [usuarioId]);
        const usuario = resultado.rows[0];
        
        if (!usuario) {
            return res.status(404).json({ error: 'Usuário não encontrado.' });
        }
        
        // Verifica se a senha atual está correta
        const senhaCorreta = await bcrypt.compare(senhaAtual, usuario.senha);
        if (!senhaCorreta) {
            return res.status(401).json({ error: 'Senha atual incorreta.' });
        }
        
        // Criptografa a nova senha
        const saltRounds = 10;
        const novaSenhaHash = await bcrypt.hash(novaSenha, saltRounds);
        
        // Atualiza a senha
        await pool.query(
            'UPDATE usuarios SET senha = $1 WHERE id = $2',
            [novaSenhaHash, usuarioId]
        );
        
        res.status(200).json({ message: 'Senha alterada com sucesso!' });
    } catch (error) {
        console.error('Erro ao alterar senha:', error);
        res.status(500).json({ error: 'Erro interno no servidor ao alterar senha.' });
    }
});

// ===== ROTAS ADMIN =====

// Admin - Listar todos os pedidos com detalhes
app.get('/api/admin/pedidos', verificarToken, async (req, res) => {
    try {
        const pedidosQuery = `
            SELECT 
                p.id,
                p.usuario_id,
                p.valor_total,
                p.data_pedido,
                p.status,
                p.metodo_pagamento,
                u.nome as usuario_nome,
                u.email as usuario_email,
                e.rua,
                e.numero,
                e.complemento,
                e.bairro,
                e.cidade,
                e.estado,
                e.cep
            FROM pedidos p
            JOIN usuarios u ON p.usuario_id = u.id
            JOIN enderecos e ON p.endereco_id = e.id
            ORDER BY p.data_pedido DESC
        `;
        
        const pedidos = await pool.query(pedidosQuery);
        
        // Para cada pedido, buscar os itens
        const pedidosCompletos = await Promise.all(
            pedidos.rows.map(async (pedido) => {
                const itensQuery = `
                    SELECT 
                        pi.quantidade,
                        pi.preco_unitario,
                        pr.nome as produto_nome
                    FROM pedido_itens pi
                    JOIN produtos pr ON pi.produto_id = pr.id
                    WHERE pi.pedido_id = $1
                `;
                const itens = await pool.query(itensQuery, [pedido.id]);
                
                // Monta endereço completo
                const numero = pedido.numero || 'S/N';
                const complemento = pedido.complemento ? `, ${pedido.complemento}` : '';
                const endereco_completo = `${pedido.rua}, ${numero}${complemento} - ${pedido.bairro}, ${pedido.cidade}/${pedido.estado} - ${pedido.cep}`;
                
                return {
                    ...pedido,
                    endereco_completo,
                    itens: itens.rows,
                    status: pedido.status || 'Pendente'
                };
            })
        );
        
        res.json(pedidosCompletos);
    } catch (error) {
        console.error('Erro ao buscar pedidos admin:', error);
        res.status(500).json({ error: 'Erro ao buscar pedidos.' });
    }
});

// Admin - Atualizar status do pedido
app.put('/api/admin/pedidos/:id/status', verificarToken, async (req, res) => {
    const pedidoId = req.params.id;
    const { status } = req.body;
    
    const statusValidos = ['Pendente', 'Em Processamento', 'Enviado', 'Entregue', 'Cancelado'];
    
    if (!statusValidos.includes(status)) {
        return res.status(400).json({ error: 'Status inválido.' });
    }
    
    try {
        const resultado = await pool.query(
            'UPDATE pedidos SET status = $1 WHERE id = $2 RETURNING *',
            [status, pedidoId]
        );
        
        if (resultado.rows.length === 0) {
            return res.status(404).json({ error: 'Pedido não encontrado.' });
        }
        
        res.json({ message: 'Status atualizado com sucesso!', pedido: resultado.rows[0] });
    } catch (error) {
        console.error('Erro ao atualizar status:', error);
        res.status(500).json({ error: 'Erro ao atualizar status.' });
    }
});

// Admin - Atualizar estoque do produto
app.put('/api/admin/produtos/:id/estoque', verificarToken, async (req, res) => {
    const produtoId = req.params.id;
    const { estoque } = req.body;
    
    if (estoque < 0 || isNaN(estoque)) {
        return res.status(400).json({ error: 'Quantidade de estoque inválida.' });
    }
    
    try {
        const resultado = await pool.query(
            'UPDATE produtos SET estoque = $1 WHERE id = $2 RETURNING *',
            [estoque, produtoId]
        );
        
        if (resultado.rows.length === 0) {
            return res.status(404).json({ error: 'Produto não encontrado.' });
        }
        
        res.json({ message: 'Estoque atualizado com sucesso!', produto: resultado.rows[0] });
    } catch (error) {
        console.error('Erro ao atualizar estoque:', error);
        res.status(500).json({ error: 'Erro ao atualizar estoque.' });
    }
});

// Admin - Estatísticas gerais
app.get('/api/admin/estatisticas', verificarToken, async (req, res) => {
    try {
        // Total de pedidos
        const totalPedidos = await pool.query('SELECT COUNT(*) as total FROM pedidos');
        
        // Receita total
        const receitaTotal = await pool.query('SELECT SUM(valor_total) as receita FROM pedidos WHERE status != $1', ['Cancelado']);
        
        // Total de produtos
        const totalProdutos = await pool.query('SELECT COUNT(*) as total FROM produtos');
        
        // Produtos com baixo estoque (menos de 10 unidades)
        const baixoEstoque = await pool.query('SELECT COUNT(*) as total FROM produtos WHERE estoque < 10');
        
        res.json({
            totalPedidos: parseInt(totalPedidos.rows[0].total),
            receitaTotal: parseFloat(receitaTotal.rows[0].receita || 0),
            totalProdutos: parseInt(totalProdutos.rows[0].total),
            baixoEstoque: parseInt(baixoEstoque.rows[0].total)
        });
    } catch (error) {
        console.error('Erro ao buscar estatísticas:', error);
        res.status(500).json({ error: 'Erro ao buscar estatísticas.' });
    }
});

// --- INICIALIZAÇÃO DO SERVIDOR ---
const startServer = async () => {
    try {
        const client = await pool.connect();
        console.log('Conexão com o banco de dados estabelecida com sucesso.');
        client.release();
        app.listen(PORT, () => {
            console.log(`Servidor rodando em http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Falha ao conectar com o banco de dados. O servidor não foi iniciado.', error.stack);
        process.exit(1);
    }
};

startServer();