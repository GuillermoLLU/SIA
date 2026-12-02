import { createHash } from 'node:crypto';

export const BASE = { id: 'b1', name: 'Base SIA', groups: [{ id: 'g1', name: 'Proyecto 1' }], groupsError: null };
export const PROYECTO_1 = createHash('sha256').update('token-uno').digest('hex');
