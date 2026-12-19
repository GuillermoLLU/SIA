const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: 'nodo.inPhoto ?', cambia: '!nodo.inPhoto ?', pruebas: R },
  { fichero: F, busca: 'ESTADO[nodo.status] || nodo.status', cambia: 'ESTADO[nodo.status]', pruebas: R },
  { fichero: F, busca: 'ESTADO[nodo.status] || nodo.status', cambia: 'nodo.status', pruebas: R },
  { fichero: F, busca: ': FUERA_DE_LA_FOTO', cambia: ': null', pruebas: R },
  { fichero: F, busca: "nodo.center || '—'", cambia: 'nodo.center', pruebas: R },
  { fichero: F, busca: 'familia.parent.id === id || hija.id === id', cambia: 'familia.parent.id === id', pruebas: R },
  { fichero: F, busca: 'familia.parent.id === id || hija.id === id', cambia: 'hija.id === id', pruebas: R },
  { fichero: F, busca: 'familia.parent.id === id ||', cambia: 'familia.parent.id !== id ||', pruebas: R },
  { fichero: F, busca: ' || hija.id === id', cambia: '', pruebas: R },
  { fichero: F, busca: 'nodo.inPhoto && nodo.id !== id', cambia: 'nodo.id !== id', pruebas: R },
  { fichero: F, busca: 'nodo.inPhoto && nodo.id !== id', cambia: 'nodo.inPhoto', pruebas: R },
  { fichero: F, busca: 'nodo.inPhoto && nodo.id !== id', cambia: 'nodo.inPhoto || nodo.id !== id', pruebas: R },
  { fichero: F, busca: 'mia && familia === null', cambia: 'familia === null', pruebas: R },
  { fichero: F, busca: 'mia && familia === null', cambia: 'mia && familia !== null', pruebas: R },
];
