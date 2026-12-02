const express = require('express');
const recursos = require('../config/recursos');
const criarCrudController = require('../controllers/crudController');
const { autorizar } = require('../middlewares/autenticacao');

const router = express.Router();

// Registra as 5 rotas de CRUD de cada recurso, cada uma protegida pela autorização
Object.values(recursos).forEach(recurso => {
    const controller = criarCrudController(recurso);
    const rota = recurso.rota;

    router.get(rota, autorizar(recurso.nome, 'listar'), controller.listar);
    router.get(rota + '/cadastrar', autorizar(recurso.nome, 'criar'), controller.formularioNovo);
    router.post(rota, autorizar(recurso.nome, 'criar'), controller.criar);
    router.get(rota + '/:id/editar', autorizar(recurso.nome, 'editar'), controller.formularioEdicao);
    router.post(rota + '/:id/editar', autorizar(recurso.nome, 'editar'), controller.atualizar);
    router.post(rota + '/:id/excluir', autorizar(recurso.nome, 'excluir'), controller.excluir);
});

module.exports = router;
