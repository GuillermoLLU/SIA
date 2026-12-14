export const METODO = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO'].map((etiqueta, k) => ({ at: `2026-10-28 10:0${k}`, who: 'ANA', text: `[${etiqueta}] hecho` }));
export const COMPLETO = { category: 'bug', note: 'Se relanza', what: 'Se paró', how: 'Se relanzó', prevent: 'Corrección pedida', lang: 'es', step: 5 };
export const DEL_EQUIPO = { id: 1, author_id: 'u1', author_name: 'LUIS', kind: 'note', body: 'Se cayó el servicio de colas', visibility: 'internal', tag: 'DIAGNOSTICO', created_at: new Date(2026, 9, 28, 11, 20, 59).toISOString(), edited_at: null };
