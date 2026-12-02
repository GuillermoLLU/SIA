const buscar = { fichero: '../buscar-conocimiento.js', pruebas: ['./buscar-conocimiento.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./buscar-conocimiento.test.js'] };

export const MUTANTES = [
  { ...buscar, busca: 'conAcceso({ base, proyectos }, ', cambia: '((hacer) => hacer)(' },
  { ...buscar, busca: 'vectorizar(PREFIJO, query)', cambia: 'vectorizar(query, PREFIJO)' },
  { ...buscar, busca: 'match_count: cuantos', cambia: 'match_count: 20' },
  { ...buscar, busca: 'filter_project_id: proyecto', cambia: 'filter_project_id: proyectos[0]' },
  { ...buscar, busca: 'match_threshold: UMBRAL, ', cambia: '' },
  { ...buscar, busca: 'if (error) return', cambia: 'if (!error) return' },
  { ...buscar, busca: 'trozos.push(...data)', cambia: 'trozos.push(data[0])' },
  { ...buscar, busca: 'trozos.length ? ', cambia: 'true ? ' },
  { ...ayudantes, busca: 'otro.similarity - uno.similarity', cambia: 'uno.similarity - otro.similarity' },
  { ...ayudantes, busca: '.slice(0, cuantos)', cambia: '' },
  { ...ayudantes, busca: 'toFixed(3)', cambia: 'toFixed(2)' },
  { ...ayudantes, busca: 'Number(similitud.toFixed(3))', cambia: 'similitud.toFixed(3)' },
];
