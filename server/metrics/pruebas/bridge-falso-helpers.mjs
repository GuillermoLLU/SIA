import { randomUUID } from 'node:crypto';

export const sesion = () => ({ access_token: randomUUID(), refresh_token: randomUUID(), expires_in: 3600 });

export const respuestaJira = ({ path }) => (path.startsWith('/rest/api/2/search') ? { statusCode: 200, data: { issues: [] } } : { statusCode: 404, data: {} });
