const { DataTypes } = require('sequelize');
const sequelize = require('../config/bd');

const Setor = sequelize.define('Setor', {
    nome: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: { msg: 'Já existe um setor com esse nome.' }
    },
    descricao: {
        type: DataTypes.TEXT
    }
}, { tableName: 'setores' });

module.exports = Setor;
