// Autorização por perfil (RBAC): cada tipo de usuário só pode executar
// as ações listadas para cada recurso do sistema.
const permissoes = {
    administrador: {
        usuarios: ['listar', 'criar', 'editar', 'excluir'],
        perfis: ['listar', 'criar', 'editar', 'excluir'],
        setores: ['listar', 'criar', 'editar', 'excluir'],
        categorias: ['listar', 'criar', 'editar', 'excluir'],
        fornecedores: ['listar', 'criar', 'editar', 'excluir'],
        movimentacoes: ['listar', 'criar', 'editar', 'excluir'],
        solicitacoes: ['listar', 'excluir', 'acompanhar', 'aprovar', 'gerenciarFornecedores']
    },
    solicitante: {
        solicitacoes: ['listar', 'criar', 'editar', 'excluir', 'acompanhar']
    }
};

// Itens do menu: só aparecem para quem tem permissão
const itensDoMenu = [
    { texto: 'Solicitações', href: '/solicitacoes', recurso: 'solicitacoes', acao: 'listar', descricao: 'Consultar e acompanhar solicitações' },
    { texto: 'Nova solicitação', href: '/solicitacoes/cadastrar', recurso: 'solicitacoes', acao: 'criar', descricao: 'Registrar um novo pedido' },
    { texto: 'Aprovação', href: '/solicitacoes/aprovacao', recurso: 'solicitacoes', acao: 'aprovar', descricao: 'Aprovar ou rejeitar pendentes' },
    { texto: 'Usuários', href: '/usuarios', recurso: 'usuarios', acao: 'listar', descricao: 'Gerenciar usuários do sistema' },
    { texto: 'Perfis', href: '/perfis', recurso: 'perfis', acao: 'listar', descricao: 'Dados complementares dos usuários' },
    { texto: 'Setores', href: '/setores', recurso: 'setores', acao: 'listar', descricao: 'Setores da organização' },
    { texto: 'Categorias', href: '/categorias', recurso: 'categorias', acao: 'listar', descricao: 'Categorias das solicitações' },
    { texto: 'Fornecedores', href: '/fornecedores', recurso: 'fornecedores', acao: 'listar', descricao: 'Fornecedores para cotação' },
    { texto: 'Movimentações', href: '/movimentacoes', recurso: 'movimentacoes', acao: 'listar', descricao: 'Histórico das solicitações' }
];

function podeExecutar(tipoDoUsuario, recurso, acao) {
    const recursosDoTipo = permissoes[tipoDoUsuario];

    if (!recursosDoTipo || !recursosDoTipo[recurso]) {
        return false;
    }

    return recursosDoTipo[recurso].includes(acao);
}

function menuDoUsuario(tipoDoUsuario) {
    return itensDoMenu.filter(item => podeExecutar(tipoDoUsuario, item.recurso, item.acao));
}

module.exports = { podeExecutar, menuDoUsuario };
