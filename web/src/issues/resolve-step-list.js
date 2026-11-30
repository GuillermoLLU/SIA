const QUESTION = { text: true, group: 'Mensaje al centro', empty: 'Responde a la pregunta para seguir', brief: 'La respuesta es muy breve', noun: 'La respuesta' };
export const STEPS = [
  { n: 1, title: 'Categoría', fields: ['category'], empty: 'Elige la categoría para seguir' },
  { n: 2, title: 'Nota interna', fields: ['note'], text: true, empty: 'Completa la descripción para seguir', brief: 'La nota es muy breve', noun: 'La descripción' },
  { n: 3, title: 'Causa', fields: ['what'], ...QUESTION },
  { n: 4, title: 'Solución', fields: ['how'], ...QUESTION },
  { n: 5, title: 'Prevención', fields: ['prevent'], ...QUESTION },
  { n: 6, title: 'Informe', fields: [] },
];
export const LAST = STEPS.length;
