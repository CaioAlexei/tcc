import http from 'k6/http'
import { check, sleep, group } from 'k6'
import { SharedArray } from 'k6/data'
import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';

const host_name = "172.21.167.182"
const host_port = "3005"



const topcnpjs_socios_csv = new SharedArray('CNPJs', function () {
    return papaparse.parse(open('./cnpjs_carga.csv'), {
        header: true,
        skipEmptyLines: true // Boa prática para evitar erros no final do arquivo
    }).data

});

function randomNormal(min, max, skew = 1) {
    let u = 0, v = 0;
    while(u === 0) u = Math.random(); // Converter [0,1) para (0,1)
    while(v === 0) v = Math.random();
    
    // Algoritmo Box-Muller para gerar distribuição normal padrão (média 0, desvio 1)
    let num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);

    // Ajustar para o nosso intervalo [min, max]
    num = num / 10.0 + 0.5; // Achatar a curva para caber entre 0 e 1
    if (num > 1 || num < 0) num = randomNormal(min, max, skew); // Tentar de novo se sair do limite
    
    // Aplicar o "skew" (inclinação) se necessário e escalar para o intervalo
    num = Math.pow(num, skew); 
    num *= (max - min);
    num += min;
    
    return Math.round(num); // Retorna o inteiro
}

export const options = {
    scenarios:{
        empresa: {
            executor: 'ramping-vus',
            exec:'empresas_teste',
            
            startVUs: 0,
            stages: [
                {duration:'1m',target:50},
                {duration:'1m',target:50},
                {duration:'1m',target:0}
            ]
        },
        empresa_join_socios: {
            executor: 'ramping-vus',
            exec:'empresas_join_socios_teste',
            startTime:'3m',
            startVUs: 0,
            stages: [
                {duration:'1m',target:50},
                {duration:'1m',target:50},
                {duration:'1m',target:0}
            ]
        },
        empresas_join_estabelecimentos:{
            executor: 'ramping-vus',
            exec:'empresas_join_estabelecimentos_teste',
            startTime:'6m',
            startVUs: 0,
            stages: [
                {duration:'1m',target:50},
                {duration:'1m',target:50},
                {duration:'1m',target:0}
            ]

        },


        empresa_join_socios_estabelecimentos: {
            executor: 'ramping-vus',
            exec:'empresas_join_socios_estabelecimentos_teste',
            startTime:'9m',
            startVUs: 0,
            stages: [
                {duration:'1m',target:50},
                {duration:'1m',target:50},
                {duration:'1m',target:0}
            ]
        },
    
    }



};

export function empresas_teste () {

    group('Cenário - Empresas - Sem Joins', function () {

        
        const cnpjSorteado = topcnpjs_socios_csv[randomNormal(0, topcnpjs_socios_csv.length - 1)];
        const cnpj = cnpjSorteado.cnpj_basico;

        const url =`http://${host_name}:${host_port}/empresas?cnpj=${cnpj}`;
        const res = http.get(url);
        //console.log(cnpj);
        //console.log(res.body)
        const result =check(res, {
            'statuss is 200': (r) => r.status === 200,
            'tempo < 1500ms': (r) => r.timings.duration < 1500,
            'retornou dados': (r) => r.body.length > 10,

        });
        if (!result) {
            console.warn(`Falha na requisição! Status: ${res.status} | Erro: ${res.body}`);
        } 

        sleep(1);
    });
}

export function empresas_join_socios_teste () {
    group('Cenário - Empresas - Com Joins (Socio)', function () {


        const cnpjSorteado = topcnpjs_socios_csv[randomNormal(0, topcnpjs_socios_csv.length - 1)];
        const cnpj = cnpjSorteado.cnpj_basico;

        const url =`http://${host_name}:${host_port}/empresas?cnpj=${cnpj}&socios=1`;
        const res = http.get(url);
        //console.log(cnpj);
        //console.log(res.body)
        const result =check(res, {
            'status is 200': (r) => r.status === 200,
            //'tempo < 500ms': (r) => r.timings.duration < 500,
            //'tempo < 1000ms': (r) => r.timings.duration < 1000,
            'tempo < 1500ms': (r) => r.timings.duration < 1500,
            'retornou dados': (r) => r.body.length > 10,

        });
        if (!result) {
            console.warn(`Falha na requisição! Status: ${res.status} | Erro: ${res.body}`);
        } 

        sleep(1);
    
    });
}


export function empresas_join_estabelecimentos_teste () {
    group('Cenário - Empresas - Com Joins (Estabelecimentos)', function () {


        const cnpjSorteado = topcnpjs_socios_csv[randomNormal(0, topcnpjs_socios_csv.length - 1)];
        const cnpj = cnpjSorteado.cnpj_basico;

        const url =`http://${host_name}:${host_port}/empresas?cnpj=${cnpj}&estabelecimentos=1`;
        const res = http.get(url);
        //console.log(cnpj);
        //console.log(res.body)
        const result =check(res, {
            'status is 200': (r) => r.status === 200,
            //'tempo < 500ms': (r) => r.timings.duration < 500,
            //'tempo < 1000ms': (r) => r.timings.duration < 1000,
            'tempo < 1500ms': (r) => r.timings.duration < 1500,
            'retornou dados': (r) => r.body.length > 10,

        });
        if (!result) {
            console.warn(`Falha na requisição! Status: ${res.status} | Erro: ${res.body}`);
        } 

        sleep(1);
    
    });
}

export function empresas_join_socios_estabelecimentos_teste () {
    group('Cenário - Empresas - Com Joins (Socios + Estabelecimentos)', function () {


        const cnpjSorteado = topcnpjs_socios_csv[randomNormal(0, topcnpjs_socios_csv.length - 1)];
        const cnpj = cnpjSorteado.cnpj_basico;

        const url =`http://${host_name}:${host_port}/empresas?cnpj=${cnpj}&socios=1&estabelecimentos=1`;
        const res = http.get(url);
        //console.log(cnpj);
        //console.log(res.body)
        const result =check(res, {
            'status is 200': (r) => r.status === 200,
            //'tempo < 500ms': (r) => r.timings.duration < 500,
            //'tempo < 1000ms': (r) => r.timings.duration < 1000,
            'tempo < 1500ms': (r) => r.timings.duration < 1500,
            'retornou dados': (r) => r.body.length > 10,

        });
        if (!result) {
            console.warn(`Falha na requisição! Status: ${res.status} | Erro: ${res.body}`);
        } 

        sleep(1);
    
    });
}