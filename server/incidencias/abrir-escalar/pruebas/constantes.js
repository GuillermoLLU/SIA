export const HASTA_EL_ANALISIS = [
  { at: '2026-10-28 10:00', who: 'ANA', text: '[SITUACION INICIAL] No sale la ola' },
  { at: '2026-10-28 10:10', who: 'ANA', text: '[RECURRENCIA] Ninguna abierta en el centro con el mismo síntoma.' },
  { at: '2026-10-28 10:20', who: 'ANA', text: '[ANTECEDENTES] Sin antecedentes ni Jira abierto' },
  { at: '2026-10-28 10:30', who: 'ANA', text: '[ANÁLISIS] Timeouts de 8 a 12 s en el túnel RFID' },
];

export const SOLO_LA_INICIAL = [HASTA_EL_ANALISIS[0], HASTA_EL_ANALISIS[3]];
export const NOTAS_EN_SIA = [
  { issue_id: 'INC1', tag: 'RECURRENCIA', body: 'Grupo de INC2', visibility: 'internal', author_name: 'Ana López', created_at: '2026-10-28T11:00:00.000Z' },
  { issue_id: 'INC1', tag: 'ANTECEDENTES', body: 'Sin antecedentes.', visibility: 'internal', author_name: 'Ana López', created_at: '2026-10-28T11:01:00.000Z' },
  { issue_id: 'INC1', tag: 'CALLOK', body: 'Llamada', visibility: 'internal', author_name: 'Ana López', created_at: '2026-10-28T11:02:00.000Z' },
];
