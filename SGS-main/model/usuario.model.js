const { DataTypes } = require('sequelize');
const sequelize = require('../config/bd');

const Usuario = sequelize.define('Usuario', {
    nome: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: { msg: 'Já existe um usuário com esse e-mail.' },
        validate: { isEmail: { msg: 'Informe um e-mail válido.' } }
    },
    // Guarda o hash da senha (bcrypt), nunca a senha em texto puro
    senha: {
        type: DataTypes.STRING,
        allowNull: false
    },
    tipo: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isIn: {
                args: [['administrador', 'solicitante']],
                msg: 'Tipo de usuário inválido.'
            }
        }
    }
}, { tableName: 'usuarios' });

module.exports = Usuario;
