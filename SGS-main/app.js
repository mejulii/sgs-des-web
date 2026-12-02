require('dotenv').config();

const express = require('express');
const exphbs = require('express-handlebars');
const session = require('express-session');

const { sequelize } = require('./model');
const { disponibilizarUsuarioNasViews } = require('./middlewares/autenticacao');
const autenticacaoRoutes = require('./routes/autenticacao.routes');
const solicitacaoRoutes = require('./routes/solicitacao.routes');
const crudRoutes = require('./routes/crud.routes');

const app = express();

app.engine('handlebars', exphbs.engine({
    defaultLayout: 'main',
    helpers: {
        ifEquals: function (a, b, options) {
            return a == b ? options.fn(this) : options.inverse(this);
        },
        formatarData: function (data) {
            return data
                ? new Date(data).toLocaleString('pt-BR', { timeZone: 'America/Recife' })
                : '';
        },
        formatarMoeda: function (valor) {
            return valor === null || valor === undefined
                ? '-'
                : Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        },
        classeDoStatus: function (status) {
            const classes = { pendente: 'warning text-dark', aprovada: 'success', rejeitada: 'danger' };
            return classes[status] || 'secondary';
        }
    }
}));

app.set('view engine', 'handlebars');

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(session({
    secret: process.env.SESSION_SECRET || 'sgs-secret',
    resave: false,
    saveUninitialized: false
}));

app.use(disponibilizarUsuarioNasViews);

app.use(autenticacaoRoutes);
app.use(solicitacaoRoutes);
app.use(crudRoutes);

app.use((req, res) => {
    res.status(404).render('naoEncontrado', { titulo: 'Página não encontrada' });
});

async function iniciar() {
    await sequelize.sync();

    console.log('Banco de dados conectado!');

    const porta = process.env.PORT || 3000;

    app.listen(porta, () => {
        console.log('Servidor rodando em http://localhost:' + porta);
    });
}

iniciar().catch(erro => {
    console.error('Falha ao iniciar a aplicação:', erro.message);
    process.exit(1);
});
