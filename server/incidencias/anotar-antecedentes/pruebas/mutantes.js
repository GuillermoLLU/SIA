const A = ['./ayudantes.test.js'];
const F = '../ayudantes.js';

export const MUTANTES = [
  { fichero: F, busca: 'Array.isArray(marcadas) && ', cambia: '', pruebas: A },
  { fichero: F, busca: 'new Set(marcadas).size === marcadas.length && ', cambia: '', pruebas: A },
  { fichero: F, busca: 'marcadas.every(', cambia: 'marcadas.some(', pruebas: A },
  { fichero: F, busca: 'valen ? null : NO_ES_ANTECEDENTE', cambia: 'valen ? NO_ES_ANTECEDENTE : null', pruebas: A },
  { fichero: F, busca: 'marcadas.length ?', cambia: '!marcadas.length ?', pruebas: A },
  { fichero: F, busca: ".join('; ')", cambia: ".join(', ')", pruebas: A },
  { fichero: F, busca: '(${antecedente.text})', cambia: '', pruebas: A },
  { fichero: F, busca: 'familia ? [familia.parent.id', cambia: 'familia ? [', pruebas: A },
  { fichero: F, busca: '...familia.children.map((hija) => hija.id)', cambia: '', pruebas: A },
  { fichero: F, busca: ' : [id]);', cambia: ' : []);', pruebas: A },
];
