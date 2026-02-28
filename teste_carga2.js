import http from 'k6/http'
import { check, sleep } from 'k6'
import { SharedArray } from 'k6/data'
import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';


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
    stages: [
    { duration: '1m', target: 50 },
    { duration: '3m', target: 50 },
    { duration: '1m', target: 0 },
  ],

};

export default function () {

    const cnpjSorteado = topcnpjs_socios_csv[Math.floor(Math.random() * topcnpjs_socios_csv.length)];
    const cnpj = cnpjSorteado.cnpj_basico;

    const url =`http://localhost:3005/empresas?cnpj=${cnpj}&estabelecimentos=1&socios=1&simples=1`;
    const res = http.get(url);
    //console.log(cnpj);
   /* const payload = JSON.stringify({
        cnpj: cnpj
    });

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    const res = http.request('GET',url, payload, params);
    
    */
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



}