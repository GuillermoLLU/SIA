export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '[base.id, base.powerKey]', cambia: '[base.id]', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: '[base.id, base.powerKey]', cambia: '[base.powerKey]', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: 'JSON.stringify([base.id, base.powerKey])', cambia: '`${base.id}${base.powerKey}`', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: 'guardado !== undefined && ', cambia: '', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: 'ahora - guardado.cuando < VALE_MS', cambia: 'ahora - guardado.cuando <= VALE_MS', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: 'ahora - guardado.cuando < VALE_MS', cambia: 'ahora - guardado.cuando > VALE_MS', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: 'ahora - guardado.cuando', cambia: 'ahora + guardado.cuando', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: '!error && ', cambia: '', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: ' && typeof data === \'object\'', cambia: '', pruebas: ['./reglas.test.js'] },
];
