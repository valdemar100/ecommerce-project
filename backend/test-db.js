// test-db.js
const { Pool } = require('pg');

console.log('Iniciando teste de conexão com o banco de dados...');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'ecommerce_db',
  password: '20032009', // Sua senha aqui
  port: 5432,
});

async function testConnection() {
  let client;
  try {
    console.log('Tentando obter uma conexão do pool...');
    client = await pool.connect(); // Tenta se conectar
    console.log('Conexão bem-sucedida! O banco de dados está online.');

    const res = await client.query('SELECT NOW()'); // Faz uma consulta simples
    console.log('Resposta do banco:', res.rows[0]);

  } catch (err) {
    console.error('ERRO AO CONECTAR COM O BANCO DE DADOS:', err.stack);
  } finally {
    if (client) {
      client.release(); // Libera a conexão
      console.log('Conexão liberada.');
    }
    await pool.end(); // Fecha o pool de conexões
    console.log('Pool de conexões encerrado.');
  }
}

testConnection();