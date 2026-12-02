const { DataTypes } = require('sequelize');
const sequelize = require('../config/bd');

const Solicitacao = sequelize.define('Solicitacao', {
    titulo: {
        type: DataTypes.STRING,
        allowNull: false
    },
    descricao: {
        type: DataTypes.TEXT
    },
    prioridade: {
        type: DataTypes.STRING
    },
    status: {
        type: DataTypes.STRING,
        defaultValue: 'pendente'
    },
    motivoRejeicao: {
        type: DataTypes.TEXT
    },
    etapa: {
        type: DataTypes.STRING
    }
}, { tableName: 'solicitacoes' });

module.exports = Solicitacao;
