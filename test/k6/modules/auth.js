import http from 'k6/http';
import { check } from 'k6';

export function login() {
  const url = `${__ENV.BASE_URL}/auth/login`;

  const payload = JSON.stringify({
    email: __ENV.USER_EMAIL,
    password: __ENV.USER_PASSWORD,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = http.post(url, payload, params);

  check(response, {
    'Login realizado com sucesso': (r) => r.status === 200,
    'Token JWT retornado': (r) => !!r.json('token'),
  });

  return response.json('token');
}