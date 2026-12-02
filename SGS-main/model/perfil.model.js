const { DataTypes } = require('sequelize');
const sequelize = require('../config/bd');

const Perfil = sequelize.define('Perfil', {
    telefone: {
        type: DataTypes.STRING
    },
    cargo: {
        type: DataTypes.STRING
    },
    matricula: {
        type: DataTypes.STRING
    }
}, { tableName: 'perfis' });

module.exports = Perfil;
