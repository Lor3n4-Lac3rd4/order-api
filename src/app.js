const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./config/database');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares - APENAS UMA VEZ
app.use(cors());
app.use(express.json());

// **DEBUG MIDDLEWARE - Adicione esta parte ANTES das rotas**
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Rotas - APENAS UMA VEZ
app.use('/', orderRoutes);

// Rota de health check - FORMATO CORRIGIDO
app.get('/health', (req, res) => {
  res.json({ 
    "status": "API está funcionando", 
    "timestamp": new Date().toISOString().replace(/\.\d+Z$/, 'Z')
  });
});

// Middleware de tratamento de erros
app.use((error, req, res, next) => {
  console.error('Erro não tratado:', error);
  res.status(500).json({
    "error": "Erro interno do servidor"
  });
});

// Rota não encontrada
app.use('*', (req, res) => {
  res.status(404).json({
    "error": "Rota não encontrada"
  });
});

// Inicializar servidor
const startServer = async () => {
  try {
    // Inicializar banco de dados
    await initializeDatabase();
    
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Erro ao iniciar servidor:', error);
    process.exit(1);
  }
};

startServer();