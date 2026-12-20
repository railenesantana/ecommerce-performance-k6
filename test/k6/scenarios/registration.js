import { sleep, check } from 'k6';
import { users } from '../modules/test-data.js';
import { register } from '../modules/register.js';

export const options = {
  vus: 2,
  iterations: 6,
};

export default function () {
  const user = users[__ITER % users.length];

  const response = register(user);

  check(response, {
    'Resposta do cadastro recebida': (r) => r.status === 200 || r.status === 201,
  });

  sleep(1);
}