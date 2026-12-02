const { podeExecutar, menuDoUsuario } = require('../config/permissoes');

// Deixa o usuário logado e o menu disponíveis em todas as telas
function disponibilizarUsuarioNasViews(req, res, next) {
    const usuario = req.session.usuario;

    res.locals.usuarioLogado = usuario || null;
    res.locals.menu = usuario ? menuDoUsuario(usuario.tipo) : [];

    next();
}

function exigirLogin(req, res, next) {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }

    next();
}

// Autorização: só passa quem tem permissão para a ação no recurso
function autorizar(recurso, acao) {
    return (req, res, next) => {
        const usuario = req.session.usuario;

        if (!usuario) {
            return res.redirect('/login');
        }

        if (!podeExecutar(usuario.tipo, recurso, acao)) {
            return res.status(403).render('acessoNegado', { titulo: 'Acesso negado' });
        }

        next();
    };
}

module.exports = { disponibilizarUsuarioNasViews, exigirLogin, autorizar };
