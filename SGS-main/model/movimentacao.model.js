const { DataTypes } = require('sequelize');
const sequelize = require('../config/bd');

// Cada movimentação é um registro do histórico de uma solicitação
const Movimentacao = sequelize.define('Movimentacao', {
    acao: {
        type: DataTypes.STRING,
        allowNull: false
    },
    descricao: {
        type: DataTypes.TEXT,
        allowNull: false
    }
}, { tableName: 'movimentacoes' });

module.exports = Movimentacao;
