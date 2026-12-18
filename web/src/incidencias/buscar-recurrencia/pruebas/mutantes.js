const R = ['./reglas.test.js'];
const B = ['./bridge.test.js'];
const F = '../ayudantes-reglas.js';
const P = '../ayudantes-bridge.js';

export const MUTANTES = [
  { fichero: F, busca: 'cuantas === 1', cambia: 'cuantas !== 1', pruebas: R },
  { fichero: F, busca: 'cuantas === 1', cambia: 'cuantas <= 1', pruebas: R },
  { fichero: F, busca: 'Vinculada a ${parent}', cambia: 'Vinculada a ', pruebas: R },
  { fichero: F, busca: 'y en la mesa de ${holder}.', cambia: 'y en la mesa de .', pruebas: R },
  { fichero: F, busca: 'y en la mesa de ${holder}. ${faltaEstablecerEnRemedy(remedy)}', cambia: 'y en la mesa de ${holder}. ', pruebas: R },
  { fichero: F, busca: 'Grupo creado con ${parent}', cambia: 'Grupo creado con ', pruebas: R },
  { fichero: F, busca: 'de padre, en la mesa de ${holder}.', cambia: 'de padre, en la mesa de .', pruebas: R },
  { fichero: F, busca: 'if (n === actual)', cambia: 'if (n !== actual)', pruebas: R },
  { fichero: F, busca: 'if (n === actual)', cambia: 'if (n <= actual)', pruebas: R },
  { fichero: F, busca: 'if (guardado)', cambia: 'if (!guardado)', pruebas: R },
  { fichero: F, busca: 'n <= visto ?', cambia: 'n < visto ?', pruebas: R },
  { fichero: F, busca: 'n <= visto ?', cambia: 'n >= visto ?', pruebas: R },
  { fichero: F, busca: "return 'hecho';", cambia: "return 'abierto';", pruebas: R },
  { fichero: P, busca: 'body: { parent: padre }', cambia: 'body: {}', pruebas: B },
  { fichero: P, busca: 'body: grupo', cambia: 'body: {}', pruebas: B },
  { fichero: P, busca: 'body: { parents: padres }', cambia: 'body: {}', pruebas: B },
  { fichero: P, busca: '/recurrence/none`, { method: \'POST\'', cambia: '/recurrence/none`, { method: \'PUT\'', pruebas: B },
  { fichero: P, busca: '/recurrence/join`', cambia: '/recurrence`', pruebas: B },
];
