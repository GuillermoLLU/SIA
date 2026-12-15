const A = ['./ayudantes.test.js'];
const F = '../ayudantes.js';

export const MUTANTES = [
  { fichero: F, busca: '!Array.isArray(children) || ', cambia: '', pruebas: A },
  { fichero: F, busca: 'children.length === 0', cambia: 'children.length === 1', pruebas: A },
  { fichero: F, busca: 'new Set(children).size !== children.length || ', cambia: '', pruebas: A },
  { fichero: F, busca: '!children.every(', cambia: '!children.some(', pruebas: A },
  { fichero: F, busca: '  if (!conTexto(problem)) return SIN_PROBLEMA;\n', cambia: '', pruebas: A },
  { fichero: F, busca: '[...problem.trim()].length > MAX_PROBLEMA', cambia: '[...problem.trim()].length >= MAX_PROBLEMA', pruebas: A },
  { fichero: F, busca: '[...problem.trim()]', cambia: '[...problem]', pruebas: A },
  { fichero: F, busca: '(CRITICIDAD[b.priority] ?? 0) - (CRITICIDAD[a.priority] ?? 0)', cambia: '(CRITICIDAD[a.priority] ?? 0) - (CRITICIDAD[b.priority] ?? 0)', pruebas: A },
  { fichero: F, busca: '(CRITICIDAD[b.priority] ?? 0)', cambia: 'CRITICIDAD[b.priority]', pruebas: A },
  { fichero: F, busca: 'a.reported.localeCompare(b.reported)', cambia: 'b.reported.localeCompare(a.reported)', pruebas: A },
  { fichero: F, busca: ' || a.id.localeCompare(b.id)', cambia: '', pruebas: A },
  { fichero: F, busca: '${problema.trim()}', cambia: '${problema}', pruebas: A },
  { fichero: F, busca: "hijas.join(', ')", cambia: "hijas.join(',')", pruebas: A },
  { fichero: F, busca: 'origenDe(foto.buscar(id))', cambia: "'SGA'", pruebas: A },
];
