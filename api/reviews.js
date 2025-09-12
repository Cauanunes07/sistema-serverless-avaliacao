// api/reviews.js
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
  }
  
  const { Client } = require('pg');
  
  module.exports = async (req, res) => {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Método não permitido.' });
    }
  
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      return res.status(500).json({ error: 'Configuração de banco de dados ausente.' });
    }
  
    const client = new Client({
      connectionString,
      ssl: {
        rejectUnauthorized: false
      }
    });
  
    try {
      await client.connect();
      const query = 'SELECT rating, review, created_at FROM ratings ORDER BY created_at DESC LIMIT 5';
      const result = await client.query(query);
  
      res.status(200).json(result.rows);
    } catch (error) {
      console.error('Erro ao buscar avaliações:', error);
      res.status(500).json({ error: 'Erro interno do servidor.' });
    } finally {
      await client.end();
    }
  };