import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

const productsDuration = new Trend('products_duration');
const searchDuration = new Trend('search_products_duration');

export const options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '20s', target: 40 },
    { duration: '20s', target: 70 },
    { duration: '10s', target: 0 },
  ],
};

export default function () {
  const products = http.get(`${__ENV.BASE_URL}/products`);
  productsDuration.add(products.timings.duration);

  check(products, {
    'GET /products respondeu 200': (r) => r.status === 200,
  });

  const search = http.get(`${__ENV.BASE_URL}/search/products?q=Notebook`);
  searchDuration.add(search.timings.duration);

  check(search, {
    'GET /search/products respondeu 200': (r) => r.status === 200,
  });

  sleep(1);
}