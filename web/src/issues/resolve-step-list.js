const QUESTION = { text: true, group: 'Mensaje al centro', empty: 'Responde a la pregunta para seguir', brief: 'La respuesta es muy breve', noun: 'La respuesta' };
export const STEPS = [
  { n: 1, title: 'Nota interna', fields: ['note'], text: true, empty: 'Completa la descripción para seguir', brief: 'La nota es muy breve', noun: 'La descripción' },
  { n: 2, title: 'Causa', fields: ['what'], ...QUESTION },
  { n: 3, title: 'Solución', fields: ['how'], ...QUESTION },
  { n: 4, title: 'Prevención', fields: ['prevent'], ...QUESTION },
  { n: 5, title: 'Informe', fields: ['category'], empty: 'Elige la categoría de cierre para generar el informe' },
];
export const LAST = STEPS.length;
