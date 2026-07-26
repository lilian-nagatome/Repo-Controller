const { ProdutoModel, EstoqueModel, VendaModel, ReposicaoModel } = require('natura-estoque-model');

const VendasController = {
  listar: async (req, res) => {
    try {
      const rows = await VendaModel.buscarTodas();
      res.json(rows);
    } catch (e) { res.status(500).json({ erro: e.message }); }
  },

  criar: async (req, res) => {
    const { produto_id, quantidade } = req.body;
    if (!produto_id || !quantidade) {
      return res.status(400).json({ erro: 'produto_id e quantidade são obrigatórios' });
    }
    try {
      const produto = await ProdutoModel.buscarPorId(produto_id);
      if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });

      const estoqueAtual = await EstoqueModel.buscarPorProduto(produto_id);
      if (!estoqueAtual) return res.status(404).json({ erro: 'Estoque não encontrado' });
      if (estoqueAtual.quantidade < quantidade) {
        return res.status(400).json({ erro: 'Quantidade insuficiente em estoque' });
      }

      const venda = await VendaModel.criar(produto_id, quantidade, produto.preco);

      const novaQtd = estoqueAtual.quantidade - quantidade;
      await EstoqueModel.decrementar(produto_id, quantidade);

      // Regra de negócio: pedido automático se abaixo do mínimo
      if (novaQtd < estoqueAtual.quantidade_minima) {
        const jaExiste = await ReposicaoModel.jaExistePendente(produto_id);
        if (!jaExiste) {
          await ReposicaoModel.criarPedido(produto_id, estoqueAtual.quantidade_minima - novaQtd);
        }
      }

      res.status(201).json(venda);
    } catch (e) { res.status(500).json({ erro: e.message }); }
  },
};

module.exports = VendasController;
