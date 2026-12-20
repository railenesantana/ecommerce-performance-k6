import { Counter, Trend } from 'k6/metrics';

export const registrationsCreated = new Counter('registrations_created');
export const registrationDuration = new Trend('registration_duration');