import http from 'k6/http';
import { check, sleep } from 'k6';
import { login } from '../modules/auth.js';
import { getProducts } from '../modules/products.js';

export const options = {
  stages: [
    { duration: '10s', target: 2 },
    { duration: '20s', target: 5 },
    { duration: '10s', target: 5 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<400'],
  },
};

// Executa uma única vez antes do teste
export function setup() {
  const token = login();
  return { token };
}

// Cada VU reutiliza o token recebido do setup
export default function (data) {
  const response = http.get(`${__ENV.BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  check(response, {
    'Usuário autenticado': (r) => r.status === 200,
  });
  getProducts();

  sleep(1);
}