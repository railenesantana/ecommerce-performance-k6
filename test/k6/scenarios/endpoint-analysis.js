import http from 'k6/http';
import { check, sleep } from 'k6';
import { login } from '../modules/auth.js';
import { Trend, Rate } from 'k6/metrics';

const ordersDuration = new Trend('orders_duration');
const ordersErrors = new Rate('orders_errors');

export const options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '20s', target: 40 },
    { duration: '20s', target: 70 },
    { duration: '10s', target: 0 },
  ],
};

export function setup() {
  return { token: login() };
}

export default function (data) {
  const response = http.get(`${__ENV.BASE_URL}/orders`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  ordersDuration.add(response.timings.duration);
  ordersErrors.add(response.status >= 500);

  check(response, {
    'GET /orders respondeu 200': (r) => r.status === 200,
  });

  sleep(1);
}