export const HASTA_EL_ANALISIS = [
  { at: '2026-10-28 10:00', who: 'ANA', text: '[SITUACION INICIAL] No sale la ola' },
  { at: '2026-10-28 10:10', who: 'ANA', text: '[RECURRENCIA] Ninguna abierta en el centro con el mismo síntoma.' },
  { at: '2026-10-28 10:20', who: 'ANA', text: '[ANTECEDENTES] Sin antecedentes ni Jira abierto' },
  { at: '2026-10-28 10:30', who: 'ANA', text: '[ANÁLISIS] Timeouts de 8 a 12 s en el túnel RFID' },
];
export const ESCALADO = { mode: 'escalate', dest: 'sisupac', reason: 'Timeouts', step: 5 };
