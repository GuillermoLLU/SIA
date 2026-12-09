export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div data-marca="mesa"><input data-marca="campo-ajeno" /><form data-act-form="otra"></form></div>';
export const ISSUE = { id: 'INC1' };
export const JIRA = {
  key: 'ERA-1', summary: 'Falla <el> stock', status: 'Resuelto', priority: 'Alta', type: 'Bug', project: 'ERA', team: '', assignee: '', created: '2026-12-01 09:00:00',
  resolved: '2026-12-02 10:00:00', description: '', total: 3,
  comments: [{ by: 'Eva', at: '2026-12-02 10:00:00', text: 'Corregido en la 3.2' }, { by: 'Bea', at: '', text: 'Mirando' }],
};
// lo que da el bridge de su Jira
export const SU_JIRA = { key: 'ERA-1', jira: JIRA, url: 'https://jira.test/browse/ERA-1', diagnosis: 'Diagnóstico del escalado de ERA-1: Corregido en la 3.2', closing: JIRA.comments[0] };
