const { Op } = require('sequelize');
const {
    Solicitacao,
    Usuario,
    Categoria,
    Fornecedor,
    Movimentacao,
    SolicitacaoFornecedor
} = require('../model');

const STATUS_VALIDOS = ['pendente', 'aprovada', 'rejeitada'];
const PRIORIDADES_VALIDAS = ['baixa', 'media', 'alta'];

const ETAPAS = [
    { valor: 'analise', texto: 'Em análise para compra' },
    { valor: 'compra', texto: 'Em processo de compra' },
    { valor: 'entrega', texto: 'Processo de entrega' },
    { valor: 'finalizada', texto: 'Finalizada' }
];

const ehAdmin = req => req.session.usuario.tipo === 'administrador';

async function registrarMovimentacao(solicitacaoId, acao, descricao, responsavelId) {
    await Movimentacao.create({ solicitacaoId, acao, descricao, responsavelId });
}

function textoDaEtapa(solicitacao) {
    if (solicitacao.status === 'pendente') return 'Ainda não iniciada';
    if (solicitacao.status === 'rejeitada') return 'Solicitação rejeitada';

    const etapa = ETAPAS.find(item => item.valor === solicitacao.etapa);
    return etapa ? etapa.texto : 'Ainda não iniciada';
}

function irParaAcompanhamento(res, id) {
    res.redirect('/solicitacoes/' + id + '/acompanhar');
}

// Solicitante só mexe em solicitação própria e ainda pendente
function solicitantePodeAlterar(req, solicitacao) {
    return solicitacao.usuarioId === req.session.usuario.id && solicitacao.status === 'pendente';
}

async function listar(req, res) {
    const admin = ehAdmin(req);
    const where = {};
    const filtros = { status: '', prioridade: '', busca: '' };

    if (!admin) {
        where.usuarioId = req.session.usuario.id;
    } else {
        if (STATUS_VALIDOS.includes(req.query.status)) {
            filtros.status = req.query.status;
            where.status = filtros.status;
        }

        if (PRIORIDADES_VALIDAS.includes(req.query.prioridade)) {
            filtros.prioridade = req.query.prioridade;
            where.prioridade = filtros.prioridade;
        }

        const busca = String(req.query.busca || '').trim();

        if (busca) {
            filtros.busca = busca;
            where[Op.or] = [
                { titulo: { [Op.iLike]: '%' + busca + '%' } },
                { '$Usuario.nome$': { [Op.iLike]: '%' + busca + '%' } }
            ];
        }
    }

    const registros = await Solicitacao.findAll({
        where,
        include: [Usuario, Categoria],
        order: [['id', 'DESC']]
    });

    const solicitacoes = registros.map(registro => {
        const solicitacao = registro.toJSON();

        solicitacao.podeEditar = !admin && solicitantePodeAlterar(req, solicitacao);
        solicitacao.podeExcluir = admin
            ? solicitacao.status !== 'pendente'
            : solicitantePodeAlterar(req, solicitacao);

        return solicitacao;
    });

    res.render('solicitacoes/listar', {
        titulo: 'Solicitações',
        solicitacoes,
        isAdmin: admin,
        filtros,
        filtrado: Boolean(filtros.status || filtros.prioridade || filtros.busca)
    });
}

async function formularioNovo(req, res) {
    res.render('solicitacoes/formulario', {
        titulo: 'Nova solicitação',
        solicitacao: {},
        editando: false,
        categorias: await Categoria.findAll({ order: [['nome', 'ASC']], raw: true })
    });
}

async function criar(req, res) {
    const { titulo, descricao, prioridade, categoriaId } = req.body;

    const solicitacao = await Solicitacao.create({
        titulo,
        descricao,
        prioridade,
        categoriaId: categoriaId || null,
        usuarioId: req.session.usuario.id,
        status: 'pendente',
        etapa: null
    });

    await registrarMovimentacao(solicitacao.id, 'criada', 'Solicitação criada.', req.session.usuario.id);

    res.redirect('/solicitacoes');
}

async function formularioEdicao(req, res) {
    const solicitacao = await Solicitacao.findByPk(req.params.id, { raw: true });

    if (!solicitacao || !solicitantePodeAlterar(req, solicitacao)) {
        return res.redirect('/solicitacoes');
    }

    const categorias = (await Categoria.findAll({ order: [['nome', 'ASC']], raw: true }))
        .map(categoria => ({ ...categoria, selecionada: categoria.id === solicitacao.categoriaId }));

    res.render('solicitacoes/formulario', {
        titulo: 'Editar solicitação',
        solicitacao,
        editando: true,
        categorias,
        prioridadeBaixa: solicitacao.prioridade === 'baixa',
        prioridadeMedia: solicitacao.prioridade === 'media',
        prioridadeAlta: solicitacao.prioridade === 'alta'
    });
}

async function atualizar(req, res) {
    const solicitacao = await Solicitacao.findByPk(req.params.id);

    if (!solicitacao || !solicitantePodeAlterar(req, solicitacao)) {
        return res.redirect('/solicitacoes');
    }

    const { titulo, descricao, prioridade, categoriaId } = req.body;

    await solicitacao.update({
        titulo,
        descricao,
        prioridade,
        categoriaId: categoriaId || null
    });

    await registrarMovimentacao(solicitacao.id, 'editada', 'Dados da solicitação alterados.', req.session.usuario.id);

    res.redirect('/solicitacoes');
}

async function excluir(req, res) {
    const solicitacao = await Solicitacao.findByPk(req.params.id);

    if (!solicitacao) {
        return res.redirect('/solicitacoes');
    }

    const permitido = ehAdmin(req)
        ? solicitacao.status !== 'pendente'
        : solicitantePodeAlterar(req, solicitacao);

    if (permitido) {
        await solicitacao.destroy();
    }

    res.redirect('/solicitacoes');
}

async function acompanhar(req, res) {
    const registro = await Solicitacao.findByPk(req.params.id, {
        include: [
            Usuario,
            Categoria,
            { model: Movimentacao, as: 'movimentacoes', include: [{ model: Usuario, as: 'responsavel' }] }
        ],
        order: [[{ model: Movimentacao, as: 'movimentacoes' }, 'id', 'ASC']]
    });

    if (!registro) {
        return res.redirect('/solicitacoes');
    }

    const solicitacao = registro.toJSON();

    if (!ehAdmin(req) && solicitacao.usuarioId !== req.session.usuario.id) {
        return res.redirect('/solicitacoes');
    }

    const dados = {
        titulo: 'Acompanhar solicitação',
        solicitacao,
        etapaTexto: textoDaEtapa(solicitacao),
        etapas: ETAPAS,
        isAdmin: ehAdmin(req),
        pendente: solicitacao.status === 'pendente',
        aprovada: solicitacao.status === 'aprovada'
    };

    // Fornecedores e cotações só aparecem para o administrador
    if (dados.isAdmin) {
        const cotacoes = await SolicitacaoFornecedor.findAll({
            where: { solicitacaoId: solicitacao.id },
            include: [Fornecedor]
        });

        const idsVinculados = cotacoes.map(cotacao => cotacao.fornecedorId);

        dados.cotacoes = cotacoes.map(cotacao => cotacao.toJSON());

        const filtroFornecedores = idsVinculados.length > 0
            ? { id: { [Op.notIn]: idsVinculados } }
            : {};

        dados.fornecedoresDisponiveis = await Fornecedor.findAll({
            where: filtroFornecedores,
            order: [['nome', 'ASC']],
            raw: true
        });
    }

    res.render('solicitacoes/acompanhar', dados);
}

async function listarPendentes(req, res) {
    const registros = await Solicitacao.findAll({
        where: { status: 'pendente' },
        include: [Usuario, Categoria],
        order: [['id', 'ASC']]
    });

    res.render('solicitacoes/aprovacao', {
        titulo: 'Aprovação de solicitações',
        solicitacoes: registros.map(registro => registro.toJSON())
    });
}

async function aprovar(req, res) {
    const solicitacao = await Solicitacao.findByPk(req.params.id);

    if (!solicitacao || solicitacao.status !== 'pendente') {
        return res.redirect('/solicitacoes/aprovacao');
    }

    await solicitacao.update({ status: 'aprovada', etapa: 'analise', motivoRejeicao: null });

    await registrarMovimentacao(solicitacao.id, 'aprovada', 'Solicitação aprovada.', req.session.usuario.id);

    irParaAcompanhamento(res, solicitacao.id);
}

async function rejeitar(req, res) {
    const solicitacao = await Solicitacao.findByPk(req.params.id);

    if (!solicitacao || solicitacao.status !== 'pendente') {
        return res.redirect('/solicitacoes/aprovacao');
    }

    const motivoRejeicao = String(req.body.motivoRejeicao || '').trim();

    if (!motivoRejeicao) {
        return irParaAcompanhamento(res, solicitacao.id);
    }

    await solicitacao.update({ status: 'rejeitada', etapa: 'rejeitada', motivoRejeicao });

    await registrarMovimentacao(solicitacao.id, 'rejeitada', 'Solicitação rejeitada: ' + motivoRejeicao, req.session.usuario.id);

    irParaAcompanhamento(res, solicitacao.id);
}

async function atualizarEtapa(req, res) {
    const solicitacao = await Solicitacao.findByPk(req.params.id);

    if (!solicitacao) {
        return res.redirect('/solicitacoes');
    }

    const etapa = ETAPAS.find(item => item.valor === req.body.etapa);

    if (solicitacao.status === 'aprovada' && etapa) {
        await solicitacao.update({ etapa: etapa.valor });

        await registrarMovimentacao(solicitacao.id, 'etapa', 'Etapa alterada para: ' + etapa.texto + '.', req.session.usuario.id);
    }

    irParaAcompanhamento(res, solicitacao.id);
}

async function vincularFornecedor(req, res) {
    const solicitacao = await Solicitacao.findByPk(req.params.id);
    const fornecedor = await Fornecedor.findByPk(req.body.fornecedorId);

    if (!solicitacao || !fornecedor) {
        return res.redirect('/solicitacoes');
    }

    const valorCotado = String(req.body.valorCotado || '').replace(',', '.');

    await SolicitacaoFornecedor.upsert({
        solicitacaoId: solicitacao.id,
        fornecedorId: fornecedor.id,
        valorCotado: valorCotado === '' || isNaN(Number(valorCotado)) ? null : Number(valorCotado)
    });

    await registrarMovimentacao(solicitacao.id, 'observacao', 'Cotação registrada com o fornecedor ' + fornecedor.nome + '.', req.session.usuario.id);

    irParaAcompanhamento(res, solicitacao.id);
}

async function desvincularFornecedor(req, res) {
    await SolicitacaoFornecedor.destroy({
        where: {
            solicitacaoId: req.params.id,
            fornecedorId: req.params.fornecedorId
        }
    });

    irParaAcompanhamento(res, req.params.id);
}

module.exports = {
    listar,
    formularioNovo,
    criar,
    formularioEdicao,
    atualizar,
    excluir,
    acompanhar,
    listarPendentes,
    aprovar,
    rejeitar,
    atualizarEtapa,
    vincularFornecedor,
    desvincularFornecedor
};
