const { DataTypes } = require('sequelize');
const sequelize = require('../config/bd');

const Fornecedor = sequelize.define('Fornecedor', {
    nome: {
        type: DataTypes.STRING,
        allowNull: false
    },
    cnpj: {
        type: DataTypes.STRING
    },
    email: {
        type: DataTypes.STRING,
        validate: { isEmail: { msg: 'Informe um e-mail válido.' } }
    },
    telefone: {
        type: DataTypes.STRING
    }
}, { tableName: 'fornecedores' });

module.exports = Fornecedor;
