const express = require('express');
const cors    = require('cors');
const { init } = require('natura-estoque-model');

const ProdutosController  = require('./controllers/produtosController');
const EstoqueController   = require('./controllers/estoqueController');
const VendasController    = require('./controllers/vendasController');
const ReposicaoController = require('./controllers/reposicaoController');

const app  = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────
// PRODUTOS
// ─────────────────────────────────────────
app.get('/produtos',        ProdutosController.listar);
app.get('/produtos/:id',    ProdutosController.buscarPorId);
app.post('/produtos',       ProdutosController.criar);
app.delete('/produtos/:id', ProdutosController.deletar);

// ─────────────────────────────────────────
// ESTOQUE
// ─────────────────────────────────────────
app.get('/estoque',                    EstoqueController.listar);
app.put('/estoque/:produto_id',        EstoqueController.atualizar);

// ─────────────────────────────────────────
// VENDAS
// ─────────────────────────────────────────
app.get('/vendas',  VendasController.listar);
app.post('/vendas', VendasController.criar);

// ─────────────────────────────────────────
// PEDIDOS DE REPOSIÇÃO
// ─────────────────────────────────────────
app.get('/pedidos-reposicao',         ReposicaoController.listar);
app.put('/pedidos-reposicao/:id',     ReposicaoController.atualizarStatus);

// ─────────────────────────────────────────
// START
// ─────────────────────────────────────────
init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🌿 API Natura Estoque rodando em http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Erro ao inicializar banco:', err);
    process.exit(1);
  });
