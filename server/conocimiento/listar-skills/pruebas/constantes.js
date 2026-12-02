import { createHash } from 'node:crypto';

export const HUELLA_AJENA = createHash('sha256').update('prj-otro-e2e').digest('hex');
