const { EstoqueModel, ReposicaoModel } = require('natura-estoque-model');

const EstoqueController = {
  listar: async (req, res) => {
    try {
      const rows = await EstoqueModel.buscarTodos();
      res.json(rows);
    } catch (e) { res.status(500).json({ erro: e.message }); }
  },

  atualizar: async (req, res) => {
    const { quantidade, quantidade_minima } = req.body;
    const produto_id = Number(req.params.produto_id);
    try {
      const atual = await EstoqueModel.buscarPorProduto(produto_id);
      if (!atual) return res.status(404).json({ erro: 'Estoque não encontrado para este produto' });

      const novaQtd = quantidade !== undefined ? Number(quantidade) : atual.quantidade;
      const novoMin = quantidade_minima !== undefined ? Number(quantidade_minima) : atual.quantidade_minima;

      await EstoqueModel.atualizar(produto_id, novaQtd, novoMin);

      // Alerta de ruptura iminente: registra/limpa timestamp de alerta crítico
      if (novaQtd <= novoMin) {
        await EstoqueModel.registrarAlerta(produto_id);
      } else {
        await EstoqueModel.limparAlerta(produto_id);
      }

      // Regra de negócio: gera pedido de reposição automaticamente se abaixo do mínimo
      if (novaQtd < novoMin) {
        const jaExiste = await ReposicaoModel.jaExistePendente(produto_id);
        if (!jaExiste) {
          await ReposicaoModel.criarPedido(produto_id, novoMin - novaQtd);
        }
      }

      const atualizado = await EstoqueModel.buscarComJoin(produto_id);
      res.json(atualizado);
    } catch (e) { res.status(500).json({ erro: e.message }); }
  },
};

module.exports = EstoqueController;
