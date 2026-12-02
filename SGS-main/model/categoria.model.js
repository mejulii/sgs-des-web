const { DataTypes } = require('sequelize');
const sequelize = require('../config/bd');

const Categoria = sequelize.define('Categoria', {
    nome: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: { msg: 'Já existe uma categoria com esse nome.' }
    },
    descricao: {
        type: DataTypes.TEXT
    }
}, { tableName: 'categorias' });

module.exports = Categoria;
