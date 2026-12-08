const R = ['./reglas.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes-reglas.js', busca: 'etiqueta.code === codigo', cambia: 'etiqueta.code !== codigo', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: ').label', cambia: ').code', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'texto.trim()', cambia: 'texto', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'texto.trim()', cambia: 'texto.trimStart()', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'texto.trim()', cambia: 'texto.trimEnd()', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'visibility: visibilidad', cambia: "visibility: 'internal'", pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'etiqueta || null', cambia: 'etiqueta', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'etiqueta || null', cambia: 'null', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'critica || !etiqueta.critica', cambia: '!etiqueta.critica', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'critica || !etiqueta.critica', cambia: 'critica || etiqueta.critica', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'warning || (', cambia: '(', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'started ? EMPEZADA', cambia: 'remedy ? EMPEZADA', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'remedy ? TAMBIEN_EN_REMEDY', cambia: 'started ? TAMBIEN_EN_REMEDY', pruebas: R },
];
