import http from 'k6/http';
import { check } from 'k6';

export function getProducts() {
  const response = http.get(`${__ENV.BASE_URL}/products`);

  check(response, {
    'Listagem de produtos com sucesso': (r) => r.status === 200,
    'Produtos retornados': (r) => r.json('items').length > 0,
  });

  return response;
}