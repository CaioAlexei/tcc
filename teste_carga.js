import http from 'k6/http'
import { check, sleep } from 'k6'
import { SharedArray } from 'k6/data'
import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';


const topcnpjs_socios_csv = new SharedArray('CNPJs', function () {
    return papaparse.parse(open('./topcnpjssocios.csv'), {header: true}).data;
});

export const options = {
    stages: [
    { duration: '1m', target: 50 },
    { duration: '3m', target: 50 },
    { duration: '1m', target: 0 },
  ],

};

export default function () {

    const randomRow = topcnpjs_socios_csv[Math.floor(Math.random() * topcnpjs_socios_csv.length)];
    const cnpj = randomRow.cnpj;

    const url ='http://localhost:3000/socios';// 'http://192.168.0.15:3000/socios';
    //console.log(cnpj)
    const payload = JSON.stringify({
        cnpj: cnpj
    });

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    //console.log(payload)
    const res = http.request('GET',url, payload, params);
    //console.log(res.body)
    const result =check(res, {
        'status is 200': (r) => r.status === 200,
        //'tempo < 500ms': (r) => r.timings.duration < 500,
        //'tempo < 1000ms': (r) => r.timings.duration < 1000,
        'tempo < 1500ms': (r) => r.timings.duration < 1500,
        'retornou dados': (r) => r.body.length > 0,

    });
    if (!result) {
        console.warn(`Falha na requisição! Status: ${res.status} | Erro: ${res.body}`);
    }   
    sleep(1);   

}