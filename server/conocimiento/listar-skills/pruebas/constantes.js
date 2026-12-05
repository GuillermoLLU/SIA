import { createHash } from 'node:crypto';

export const HUELLA_AJENA = createHash('sha256').update('prj-otro-e2e').digest('hex');
export const AJENA = { id: 'ajena', scope: 'prj-otro-e2e' };
export const COMUN = { id: 'jira', scope: null };
export const GRUPO = { token: 'prj-otro-e2e', name: 'Otro' };
