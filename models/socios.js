const {DataTypes } = require('sequelize');
const sequelize = require('../connection');


const Socio = sequelize.define('Socio', {
    cnpj: {
        type: DataTypes.STRING,
        primaryKey: true,
    },
    razao_social: {
        type: DataTypes.STRING,
    },
    cpf_cnpj_socio:{
        type: DataTypes.STRING,
    },
    nome_socio:{
        type: DataTypes.STRING,
    },
    codigo_qualificacao_socio:{
        type: DataTypes.STRING,
    },
    codigo_tipo_socio:{
        type: DataTypes.STRING,
    },
    tipo_socio:{
        type: DataTypes.STRING,
    },
    qualificacao_socio:{
        type: DataTypes.STRING,
    }


},
{
    tableName: 'socios',
    freezeTableName: true,
    timestamps: false,
}

);

module.exports = Socio;