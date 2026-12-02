const bcrypt = require('bcryptjs');
const { Usuario, Perfil, Setor, Categoria, Fornecedor, Solicitacao, Movimentacao } = require('../model');

// Cada recurso descreve um CRUD completo (campos do formulário e colunas da lista).
// O controller genérico (controllers/crudController.js) usa estas descrições.

const opcoesTipoUsuario = [
    { valor: 'administrador', texto: 'Administrador' },
    { valor: 'solicitante', texto: 'Solicitante' }
];

const opcoesAcaoMovimentacao = [
    { valor: 'criada', texto: 'Criada' },
    { valor: 'editada', texto: 'Editada' },
    { valor: 'aprovada', texto: 'Aprovada' },
    { valor: 'rejeitada', texto: 'Rejeitada' },
    { valor: 'etapa', texto: 'Mudança de etapa' },
    { valor: 'observacao', texto: 'Observação' }
];

function criarErroDeNegocio(mensagem) {
    const erro = new Error(mensagem);
    erro.erroDeNegocio = true;
    return erro;
}

const recursos = {
    usuarios: {
        nome: 'usuarios',
        rota: '/usuarios',
        singular: 'Usuário',
        plural: 'Usuários',
        model: Usuario,
        incluir: [{ model: Setor }],
        ordem: [['nome', 'ASC']],
        campos: [
            { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true },
            { nome: 'email', rotulo: 'E-mail', tipo: 'email', obrigatorio: true },
            { nome: 'senha', rotulo: 'Senha', tipo: 'password', ajudaNaEdicao: 'Deixe em branco para manter a senha atual.' },
            { nome: 'tipo', rotulo: 'Tipo', tipo: 'select', obrigatorio: true, opcoes: opcoesTipoUsuario },
            { nome: 'setorId', rotulo: 'Setor', tipo: 'select', obrigatorio: true, relacao: { model: Setor, campoTexto: 'nome' } }
        ],
        colunas: [
            { rotulo: 'Nome', valor: u => u.nome },
            { rotulo: 'E-mail', valor: u => u.email },
            { rotulo: 'Setor', valor: u => (u.Setor ? u.Setor.nome : '-') },
            { rotulo: 'Tipo', valor: u => u.tipo }
        ],
        // Criptografa a senha antes de salvar
        async tratarDados(dados, registroExistente) {
            if (dados.senha) {
                dados.senha = await bcrypt.hash(dados.senha, 10);
            } else if (registroExistente) {
                delete dados.senha;
            } else {
                throw criarErroDeNegocio('A senha é obrigatória.');
            }

            return dados;
        },
        validarExclusao(registro, req) {
            if (registro.id === req.session.usuario.id) {
                throw criarErroDeNegocio('Você não pode excluir o próprio usuário.');
            }
        }
    },

    perfis: {
        nome: 'perfis',
        rota: '/perfis',
        singular: 'Perfil',
        plural: 'Perfis',
        model: Perfil,
        incluir: [{ model: Usuario }],
        ordem: [['id', 'ASC']],
        campos: [
            { nome: 'usuarioId', rotulo: 'Usuário', tipo: 'select', obrigatorio: true, relacao: { model: Usuario, campoTexto: 'nome' } },
            { nome: 'telefone', rotulo: 'Telefone', tipo: 'text' },
            { nome: 'cargo', rotulo: 'Cargo', tipo: 'text' },
            { nome: 'matricula', rotulo: 'Matrícula', tipo: 'text' }
        ],
        colunas: [
            { rotulo: 'Usuário', valor: p => (p.Usuario ? p.Usuario.nome : '-') },
            { rotulo: 'Telefone', valor: p => p.telefone || '-' },
            { rotulo: 'Cargo', valor: p => p.cargo || '-' },
            { rotulo: 'Matrícula', valor: p => p.matricula || '-' }
        ]
    },

    setores: {
        nome: 'setores',
        rota: '/setores',
        singular: 'Setor',
        plural: 'Setores',
        model: Setor,
        incluir: [],
        ordem: [['nome', 'ASC']],
        campos: [
            { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true },
            { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea' }
        ],
        colunas: [
            { rotulo: 'Nome', valor: s => s.nome },
            { rotulo: 'Descrição', valor: s => s.descricao || '-' }
        ]
    },

    categorias: {
        nome: 'categorias',
        rota: '/categorias',
        singular: 'Categoria',
        plural: 'Categorias',
        model: Categoria,
        incluir: [],
        ordem: [['nome', 'ASC']],
        campos: [
            { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true },
            { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea' }
        ],
        colunas: [
            { rotulo: 'Nome', valor: c => c.nome },
            { rotulo: 'Descrição', valor: c => c.descricao || '-' }
        ]
    },

    fornecedores: {
        nome: 'fornecedores',
        rota: '/fornecedores',
        singular: 'Fornecedor',
        plural: 'Fornecedores',
        model: Fornecedor,
        incluir: [],
        ordem: [['nome', 'ASC']],
        campos: [
            { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true },
            { nome: 'cnpj', rotulo: 'CNPJ', tipo: 'text' },
            { nome: 'email', rotulo: 'E-mail', tipo: 'email' },
            { nome: 'telefone', rotulo: 'Telefone', tipo: 'text' }
        ],
        colunas: [
            { rotulo: 'Nome', valor: f => f.nome },
            { rotulo: 'CNPJ', valor: f => f.cnpj || '-' },
            { rotulo: 'E-mail', valor: f => f.email || '-' },
            { rotulo: 'Telefone', valor: f => f.telefone || '-' }
        ]
    },

    movimentacoes: {
        nome: 'movimentacoes',
        rota: '/movimentacoes',
        singular: 'Movimentação',
        plural: 'Movimentações',
        model: Movimentacao,
        incluir: [{ model: Solicitacao }, { model: Usuario, as: 'responsavel' }],
        ordem: [['id', 'DESC']],
        campos: [
            { nome: 'solicitacaoId', rotulo: 'Solicitação', tipo: 'select', obrigatorio: true, relacao: { model: Solicitacao, campoTexto: 'titulo' } },
            { nome: 'acao', rotulo: 'Ação', tipo: 'select', obrigatorio: true, opcoes: opcoesAcaoMovimentacao },
            { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea', obrigatorio: true }
        ],
        colunas: [
            { rotulo: 'Solicitação', valor: m => (m.Solicitacao ? m.Solicitacao.titulo : '-') },
            { rotulo: 'Ação', valor: m => m.acao },
            { rotulo: 'Descrição', valor: m => m.descricao },
            { rotulo: 'Responsável', valor: m => (m.responsavel ? m.responsavel.nome : '-') }
        ],
        // Registra quem fez a movimentação
        async tratarDados(dados, registroExistente, req) {
            if (!registroExistente) {
                dados.responsavelId = req.session.usuario.id;
            }

            return dados;
        }
    }
};

module.exports = recursos;
