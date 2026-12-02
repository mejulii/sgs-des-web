const { DataTypes } = require('sequelize');
const sequelize = require('../config/bd');

// Tabela intermediária da relação N-N entre Solicitacao e Fornecedor
const SolicitacaoFornecedor = sequelize.define('SolicitacaoFornecedor', {
    solicitacaoId: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    fornecedorId: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    valorCotado: {
        type: DataTypes.DECIMAL(10, 2)
    }
}, { tableName: 'solicitacoes_fornecedores' });

module.exports = SolicitacaoFornecedor;
