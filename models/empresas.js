const {DataTypes } = require('sequelize');
const sequelize = require('../connection');


const Empresa = sequelize.define('Empresa', {
    cnpj: {
        type: DataTypes.STRING,
        primaryKey: true,
    },
    razao_social: {
        type: DataTypes.STRING,
    },
    uf:{
        type: DataTypes.STRING,
    },
},
{
    tableName: 'empresas',
    freezeTableName: true,
    timestamps: false,
});

module.exports = Empresa;