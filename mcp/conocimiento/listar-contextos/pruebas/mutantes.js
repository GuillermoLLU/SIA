const listar = { fichero: '../listar-contextos.js', pruebas: ['./listar-contextos.test.js'] };

export const MUTANTES = [
  { ...listar, busca: 'conAcceso({ base, proyectos }, ', cambia: '((hacer) => hacer)(' },
  { ...listar, busca: ".in('project_id', proyectos)", cambia: '' },
  { ...listar, busca: ".order('id')", cambia: '' },
  { ...listar, busca: 'error ? ', cambia: 'false ? ' },
];
