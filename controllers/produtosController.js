const { ProdutoModel } = require('natura-estoque-model');

const ProdutosController = {
  listar: async (req, res) => {
    try {
      const rows = await ProdutoModel.buscarTodos();
      res.json(rows);
    } catch (e) { res.status(500).json({ erro: e.message }); }
  },

  buscarPorId: async (req, res) => {
    try {
      const row = await ProdutoModel.buscarPorId(req.params.id);
      if (!row) return res.status(404).json({ erro: 'Produto não encontrado' });
      res.json(row);
    } catch (e) { res.status(500).json({ erro: e.message }); }
  },

  criar: async (req, res) => {
    const { codigo, nome, preco } = req.body;
    if (!codigo || !nome || !preco) {
      return res.status(400).json({ erro: 'codigo, nome e preco são obrigatórios' });
    }
    try {
      const produto = await ProdutoModel.criar({ codigo, nome, preco });
      res.status(201).json(produto);
    } catch (e) {
      res.status(400).json({ erro: 'Código já cadastrado ou erro: ' + e.message });
    }
  },

  deletar: async (req, res) => {
    try {
      const result = await ProdutoModel.deletar(req.params.id);
      if (result.changes === 0) return res.status(404).json({ erro: 'Produto não encontrado' });
      res.json({ mensagem: 'Produto removido com sucesso' });
    } catch (e) { res.status(500).json({ erro: e.message }); }
  },
};

module.exports = ProdutosController;
