const R = ['./reglas.test.js'];
const B = ['./bridge.test.js'];
const F = '../ayudantes-reglas.js';
const P = '../ayudantes-bridge.js';

export const MUTANTES = [
  { fichero: F, busca: 'cuantas === 1', cambia: 'cuantas !== 1', pruebas: R },
  { fichero: F, busca: 'cuantas === 1', cambia: 'cuantas <= 1', pruebas: R },
  { fichero: F, busca: 'Vinculada a ${parent}', cambia: 'Vinculada a ', pruebas: R },
  { fichero: F, busca: 'en la mesa de ${holder}. El', cambia: 'en la mesa de . El', pruebas: R },
  { fichero: F, busca: 'Grupo creado con ${parent}', cambia: 'Grupo creado con ', pruebas: R },
  { fichero: F, busca: 'de padre, en la mesa de ${holder}. En', cambia: 'de padre, en la mesa de . En', pruebas: R },
  { fichero: F, busca: 'if (n === actual)', cambia: 'if (n !== actual)', pruebas: R },
  { fichero: F, busca: 'if (n === actual)', cambia: 'if (n <= actual)', pruebas: R },
  { fichero: F, busca: 'if (guardado && n < actual)', cambia: 'if (!guardado && n < actual)', pruebas: R },
  { fichero: F, busca: 'if (guardado && n < actual)', cambia: 'if (guardado)', pruebas: R },
  { fichero: F, busca: 'n <= visto ?', cambia: 'n < visto ?', pruebas: R },
  { fichero: F, busca: 'n <= visto ?', cambia: 'n >= visto ?', pruebas: R },
  { fichero: F, busca: "return 'hecho';", cambia: "return 'abierto';", pruebas: R },
  { fichero: F, busca: "added.length === 1 ?", cambia: "added.length !== 1 ?", pruebas: R },
  { fichero: F, busca: 'Añadidas ${added.length} incidencias', cambia: 'Añadidas  incidencias', pruebas: R },
  { fichero: F, busca: 'al grupo, en la mesa de ${holder}', cambia: 'al grupo, en la mesa de ', pruebas: R },
  { fichero: F, busca: '(grupo ? PASOS_AL_ANADIR : PASOS)', cambia: '(grupo ? PASOS : PASOS_AL_ANADIR)', pruebas: R },
  { fichero: F, busca: '(grupo ? 2 : 1)', cambia: '(grupo ? 1 : 2)', pruebas: R },
  { fichero: P, busca: '/recurrence/add`', cambia: '/recurrence`', pruebas: B },
  { fichero: P, busca: 'body: { children: hijas }', cambia: 'body: {}', pruebas: B },
  { fichero: P, busca: 'body: { parent: padre }', cambia: 'body: {}', pruebas: B },
  { fichero: P, busca: 'body: grupo', cambia: 'body: {}', pruebas: B },
  { fichero: P, busca: 'body: { parents: padres }', cambia: 'body: {}', pruebas: B },
  { fichero: P, busca: '/recurrence/none`, { method: \'POST\'', cambia: '/recurrence/none`, { method: \'PUT\'', pruebas: B },
  { fichero: P, busca: '/recurrence/join`', cambia: '/recurrence`', pruebas: B },
];
