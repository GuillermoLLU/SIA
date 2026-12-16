export const HASTA_EL_ANALISIS = [
  { at: '2026-10-28 10:00', who: 'ANA', text: '[SITUACION INICIAL] No sale la ola' },
  { at: '2026-10-28 10:10', who: 'ANA', text: '[RECURRENCIA] Ninguna abierta en el centro con el mismo síntoma.' },
  { at: '2026-10-28 10:20', who: 'ANA', text: '[ANTECEDENTES] Sin antecedentes ni Jira abierto' },
  { at: '2026-10-28 10:30', who: 'ANA', text: '[ANÁLISIS] Timeouts de 8 a 12 s en el túnel RFID' },
];

const EN_SIA = (issue, tag, body, minuto) => ({ issue_id: issue, tag, body, visibility: 'internal', author_name: 'Ana López', created_at: `2026-10-28T${minuto}:00.000Z` });

export const SOLO_LA_INICIAL = [HASTA_EL_ANALISIS[0], HASTA_EL_ANALISIS[3]];
export const NOTAS_EN_SIA = [EN_SIA('INC1', 'RECURRENCIA', 'Grupo de INC2', '11:00'), EN_SIA('INC1', 'ANTECEDENTES', 'Sin antecedentes.', '11:01'), EN_SIA('INC1', 'CALLOK', 'Llamada', '11:02')];
