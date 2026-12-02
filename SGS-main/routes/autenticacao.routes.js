const express = require('express');
const controller = require('../controllers/autenticacaoController');
const { exigirLogin } = require('../middlewares/autenticacao');

const router = express.Router();

router.get('/login', controller.mostrarLogin);
router.post('/login', controller.entrar);
router.get('/logout', controller.sair);
router.get('/', exigirLogin, controller.mostrarHome);

module.exports = router;
