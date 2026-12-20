import http from 'k6/http';
import { check } from 'k6';
import { registrationsCreated, registrationDuration } from './metrics.js';

export function register(user) {
  const uniqueEmail = `qa_${Date.now()}_${__VU}_${__ITER}@example.com`;

  const payload = JSON.stringify({
    name: user.name,
    email: uniqueEmail,
    password: user.password,
  });

  const response = http.post(
    `${__ENV.BASE_URL}/auth/register`,
    payload,
    {
      headers: { 'Content-Type': 'application/json' },
    }
  );

  registrationDuration.add(response.timings.duration);

  const success = check(response, {
    'Cadastro realizado': (r) => r.status === 201 || r.status === 200,
  });

  if (success) {
    registrationsCreated.add(1);
  }

  return response;
}