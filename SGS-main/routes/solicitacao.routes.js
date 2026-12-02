const express = require('express');
const controller = require('../controllers/solicitacaoController');
const { autorizar } = require('../middlewares/autenticacao');

const router = express.Router();

router.get('/solicitacoes', autorizar('solicitacoes', 'listar'), controller.listar);

router.get('/solicitacoes/cadastrar', autorizar('solicitacoes', 'criar'), controller.formularioNovo);
router.post('/solicitacoes', autorizar('solicitacoes', 'criar'), controller.criar);

// Esta rota precisa vir antes das rotas com :id
router.get('/solicitacoes/aprovacao', autorizar('solicitacoes', 'aprovar'), controller.listarPendentes);

router.get('/solicitacoes/:id/editar', autorizar('solicitacoes', 'editar'), controller.formularioEdicao);
router.post('/solicitacoes/:id/editar', autorizar('solicitacoes', 'editar'), controller.atualizar);

router.post('/solicitacoes/:id/excluir', autorizar('solicitacoes', 'excluir'), controller.excluir);

router.get('/solicitacoes/:id/acompanhar', autorizar('solicitacoes', 'acompanhar'), controller.acompanhar);

router.post('/solicitacoes/:id/aprovar', autorizar('solicitacoes', 'aprovar'), controller.aprovar);
router.post('/solicitacoes/:id/rejeitar', autorizar('solicitacoes', 'aprovar'), controller.rejeitar);
router.post('/solicitacoes/:id/etapa', autorizar('solicitacoes', 'aprovar'), controller.atualizarEtapa);

router.post('/solicitacoes/:id/fornecedores', autorizar('solicitacoes', 'gerenciarFornecedores'), controller.vincularFornecedor);
router.post('/solicitacoes/:id/fornecedores/:fornecedorId/remover', autorizar('solicitacoes', 'gerenciarFornecedores'), controller.desvincularFornecedor);

module.exports = router;
