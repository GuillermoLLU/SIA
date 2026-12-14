export const CATEGORIAS = [{ id: 'bug', label: 'Bug del sistema' }, { id: 'operativa', label: 'Error operativa' }, { id: 'usuarios', label: 'Usuarios' }];
export const NOTAS_DE_TRABAJO = [
  { at: '2026-10-28 10:00', who: 'ANA', text: '[SITUACION INICIAL] No sale la ola' },
  { at: '2026-10-28 10:10', who: 'ANA', text: '[RECURRENCIA] Remedy: ninguna' },
  { at: '2026-10-28 10:20', who: 'ANA', text: '[ANTECEDENTES] Sin antecedentes' },
  { at: '2026-10-28 10:30', who: 'ANA', text: '[ANÁLISIS] Revisamos la cola' },
  { at: '2026-10-28 11:00', who: 'ANA', text: '[DIAGN?STICO] Cola bloqueada' },
  { at: '2026-10-28 11:05', who: 'ANA', text: '[DIAGNOSTICO] Cola bloqueada por un bulto' },
  { at: '2026-10-28 11:30', who: 'REMEDY', text: '[RESOLUTION] auto' },
];
export const RESOLUCION = { at: '2026-10-28 11:40', who: 'LUIS', text: '[RESOLUCION] Se libera el bulto' };
export const DEL_EQUIPO = { id: 1, author_id: 'u1', author_name: 'LUIS', kind: 'note', body: 'Se cayó el servicio de colas', visibility: 'internal', tag: 'DIAGNOSTICO', created_at: new Date(2026, 9, 28, 11, 20, 59).toISOString(), edited_at: null };
