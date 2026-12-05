const listar = { fichero: '../listar-entradas.js', pruebas: ['./listar-entradas.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./listar-entradas.test.js'] };

export const MUTANTES = [
  { ...listar, busca: 'conAcceso({ base, proyectos }, ', cambia: '((hacer) => hacer)(' },
  { ...listar, busca: 'if (!(await', cambia: 'if ((await' },
  { ...listar, busca: 'error ? ', cambia: 'false ? ' },
  { ...listar, busca: 'n: i + 1', cambia: 'n: i' },
  { ...ayudantes, busca: ".eq('context_id', contexto)", cambia: '' },
  { ...ayudantes, busca: ".order('id')", cambia: '' },
  { ...ayudantes, busca: 'range(filas.length, ', cambia: 'range(0, ' },
  { ...ayudantes, busca: 'filas.length + FILAS_POR_TANDA - 1', cambia: 'filas.length + FILAS_POR_TANDA' },
  { ...ayudantes, busca: 'tanda.data.length === FILAS_POR_TANDA', cambia: 'false' },
  { ...ayudantes, busca: 'tanda.data.length === FILAS_POR_TANDA', cambia: 'tanda.data.length > 0' },
  { ...ayudantes, busca: 'if (tanda.error) return { error: tanda.error };', cambia: 'if (tanda.error) return { data: [] };' },
];
