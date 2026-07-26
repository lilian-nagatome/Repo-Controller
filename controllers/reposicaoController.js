const { ReposicaoModel } = require('natura-estoque-model');

const ReposicaoController = {
  listar: async (req, res) => {
    try {
      const rows = await ReposicaoModel.buscarTodos();
      res.json(rows);
    } catch (e) { res.status(500).json({ erro: e.message }); }
  },

  atualizarStatus: async (req, res) => {
    const { status } = req.body;
    if (!['pendente', 'enviado'].includes(status)) {
      return res.status(400).json({ erro: 'Status deve ser "pendente" ou "enviado"' });
    }
    try {
      const result = await ReposicaoModel.atualizarStatus(req.params.id, status);
      if (result.changes === 0) return res.status(404).json({ erro: 'Pedido não encontrado' });
      res.json({ mensagem: 'Status atualizado com sucesso' });
    } catch (e) { res.status(500).json({ erro: e.message }); }
  },
};

module.exports = ReposicaoController;
