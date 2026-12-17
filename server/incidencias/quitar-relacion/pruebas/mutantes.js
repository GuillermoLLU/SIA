const R = ['./reglas.test.js'];
const F = '../reglas.js';

export const MUTANTES = [
  { fichero: F, busca: 'enlace.hija === hija &&', cambia: 'true &&', pruebas: R },
  { fichero: F, busca: 'enlace.padre === id || enlace.hija === id', cambia: 'enlace.padre === id', pruebas: R },
  { fichero: F, busca: 'enlace.padre === id || enlace.hija === id', cambia: 'enlace.hija === id', pruebas: R },
  { fichero: F, busca: '?? null', cambia: '', pruebas: R },
  { fichero: F, busca: "enlace.origen === 'remedy'", cambia: "enlace.origen !== 'remedy'", pruebas: R },
  { fichero: F, busca: 'p_parent: enlace.padre', cambia: 'p_parent: id', pruebas: R },
  { fichero: F, busca: "p_issue: id, p_parent", cambia: "p_issue: enlace.hija, p_parent", pruebas: R },
];
