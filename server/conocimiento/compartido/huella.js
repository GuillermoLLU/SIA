import { createHash } from 'node:crypto';

export const huella = (token) => createHash('sha256').update(token).digest('hex');
