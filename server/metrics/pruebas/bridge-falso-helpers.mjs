import { randomUUID } from 'node:crypto';

export const sesion = () => ({ access_token: randomUUID(), refresh_token: randomUUID(), expires_in: 3600 });
