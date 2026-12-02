const sequelize = require('../config/bd');
const Usuario = require('./usuario.model');
const Perfil = require('./perfil.model');
const Setor = require('./setor.model');
const Categoria = require('./categoria.model');
const Fornecedor = require('./fornecedor.model');
const Solicitacao = require('./solicitacao.model');
const Movimentacao = require('./movimentacao.model');
const SolicitacaoFornecedor = require('./solicitacaoFornecedor.model');

// 1-1: um usuário tem um perfil
Usuario.hasOne(Perfil, { foreignKey: { name: 'usuarioId', allowNull: false, unique: true }, onDelete: 'CASCADE' });
Perfil.belongsTo(Usuario, { foreignKey: 'usuarioId' });

// 1-N: um setor tem vários usuários
Setor.hasMany(Usuario, { foreignKey: 'setorId', onDelete: 'SET NULL' });
Usuario.belongsTo(Setor, { foreignKey: 'setorId' });

// 1-N: um usuário faz várias solicitações
Usuario.hasMany(Solicitacao, { foreignKey: 'usuarioId', onDelete: 'CASCADE' });
Solicitacao.belongsTo(Usuario, { foreignKey: 'usuarioId' });

// 1-N: uma categoria tem várias solicitações
Categoria.hasMany(Solicitacao, { foreignKey: 'categoriaId', onDelete: 'SET NULL' });
Solicitacao.belongsTo(Categoria, { foreignKey: 'categoriaId' });

// 1-N: uma solicitação tem várias movimentações (histórico)
Solicitacao.hasMany(Movimentacao, { as: 'movimentacoes', foreignKey: 'solicitacaoId', onDelete: 'CASCADE' });
Movimentacao.belongsTo(Solicitacao, { foreignKey: 'solicitacaoId' });

// 1-N: um usuário é responsável por várias movimentações
Usuario.hasMany(Movimentacao, { foreignKey: 'responsavelId', onDelete: 'SET NULL' });
Movimentacao.belongsTo(Usuario, { as: 'responsavel', foreignKey: 'responsavelId' });

// N-N: uma solicitação recebe cotação de vários fornecedores e um fornecedor cota várias solicitações
Solicitacao.belongsToMany(Fornecedor, {
    through: SolicitacaoFornecedor,
    as: 'fornecedores',
    foreignKey: 'solicitacaoId',
    otherKey: 'fornecedorId'
});
Fornecedor.belongsToMany(Solicitacao, {
    through: SolicitacaoFornecedor,
    as: 'solicitacoes',
    foreignKey: 'fornecedorId',
    otherKey: 'solicitacaoId'
});
SolicitacaoFornecedor.belongsTo(Fornecedor, { foreignKey: 'fornecedorId' });
SolicitacaoFornecedor.belongsTo(Solicitacao, { foreignKey: 'solicitacaoId' });

module.exports = {
    sequelize,
    Usuario,
    Perfil,
    Setor,
    Categoria,
    Fornecedor,
    Solicitacao,
    Movimentacao,
    SolicitacaoFornecedor
};
