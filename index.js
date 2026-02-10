const express = require('express');
const app = express();
const sequelize = require('./connection');
const Empresa = require('./models/empresas');
const Socios = require('./models/socios');
app.use(express.json());

// Testar conexão ao iniciar

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});

app.get('/', (req, res) => {
    res.send('API TCC');
});

app.get('/empresas', async (req, res) => {
    const {cnpj} = req.body;


    try {
            // Isso vai gerar: SELECT num_cnpj, razao_social FROM tb_empresas_brasil;
            const lista = await Empresa.findByPk(cnpj);
            res.json(lista);

        } catch (erro) {
            console.log(erro);
            res.status(500).json({ erro: 'Erro ao buscar' });
        }
});

app.get('/socios', async (req, res) => {
    const {cnpj,tipo_socio, qualificacao_socio} = req.body;
    


    let consulta = {};

    if(cnpj){                                                               
        consulta.cnpj = cnpj;
    };
    if(tipo_socio){
        consulta.codigo_tipo_socio = tipo_socio;
    };
    if(qualificacao_socio){
        consulta.codigo_qualificacao_socio = qualificacao_socio;
    };

    if (Object.keys(consulta).length === 0) {
        return res.status(400).json({ erro: "Forneça ao menos um filtro (CNPJ ou Tipo)" });
    }



    try {
            // Isso vai gerar: SELECT num_cnpj, razao_social FROM tb_empresas_brasil;
           
            const lista = await Socios.findAll({
                where: consulta,
                raw: true // Importante usar limit em tabelas grandes!
            });

            let socios = { socios: lista

            }
            res.status(200).json(socios);

    } 
    catch (error) {
            console.log(error);
            res.status(500).json({ error_message: error.message });
    }

});