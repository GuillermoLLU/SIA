import { createHash } from 'node:crypto';

export const huella = (carpetas) => createHash('sha256').update([...carpetas].sort().join('\n')).digest('hex');
