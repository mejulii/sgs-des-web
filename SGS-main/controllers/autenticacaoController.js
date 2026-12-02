const bcrypt = require('bcryptjs');
const { Usuario } = require('../model');

function mostrarLogin(req, res) {
    if (req.session.usuario) {
        return res.redirect('/');
    }

    res.render('login', { titulo: 'Entrar', erro: null });
}

async function entrar(req, res) {
    const { email, senha } = req.body;

    const usuario = await Usuario.findOne({ where: { email: String(email || '').trim() } });

    const senhaCorreta = usuario && await bcrypt.compare(String(senha || ''), usuario.senha);

    if (!senhaCorreta) {
        return res.render('login', { titulo: 'Entrar', erro: 'E-mail ou senha incorretos.' });
    }

    // Na sessão guardamos só o necessário (nunca a senha)
    req.session.usuario = {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo
    };

    res.redirect('/');
}

function sair(req, res) {
    req.session.destroy(() => {
        res.redirect('/login');
    });
}

function mostrarHome(req, res) {
    res.render('home', { titulo: 'Início' });
}

module.exports = { mostrarLogin, entrar, sair, mostrarHome };
