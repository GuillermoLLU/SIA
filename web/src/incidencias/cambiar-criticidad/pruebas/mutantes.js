const R = ['./reglas.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes-reglas.js', busca: 'priority === actual', cambia: 'priority !== actual', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'actual || !Object', cambia: 'actual && !Object', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: '!Object.hasOwn(CRITICIDAD, priority)', cambia: '!(priority in CRITICIDAD)', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: '!Object.hasOwn(CRITICIDAD, priority)', cambia: 'false', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'return FALTA_OTRA_CRITICIDAD', cambia: "return ''", pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: '/\\S/.test(comment)', cambia: '/\\s/.test(comment)', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: "? '' : FALTA_EL_MOTIVO", cambia: "? 'x' : FALTA_EL_MOTIVO", pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'de ${id} a', cambia: 'de  a', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: '${CRITICIDAD[priority]}', cambia: '${priority}', pruebas: R },
];
