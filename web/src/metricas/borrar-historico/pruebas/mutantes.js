export const MUTANTES = [
  { fichero: '../ayudantes-estimacion.js', busca: 'p.done && faseMs >= ASENTADO_MS', cambia: 'p.done || faseMs >= ASENTADO_MS', pruebas: ['./estimacion.test.js'] },
  { fichero: '../ayudantes-estimacion.js', busca: 'faseMs >= ASENTADO_MS', cambia: 'faseMs > ASENTADO_MS', pruebas: ['./estimacion.test.js'] },
  { fichero: '../ayudantes-estimacion.js', busca: 'faseMs / p.done', cambia: 'faseMs * p.done', pruebas: ['./estimacion.test.js'] },
  { fichero: '../ayudantes-estimacion.js', busca: '((p.total - p.done) * msCada) / 1000', cambia: '(p.total * msCada) / 1000', pruebas: ['./estimacion.test.js'] },
  { fichero: '../ayudantes-estimacion.js', busca: 'known: true', cambia: 'known: false', pruebas: ['./estimacion.test.js'] },
  { fichero: '../ayudantes-estimacion.js', busca: 'known: false', cambia: 'known: true', pruebas: ['./estimacion.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'known ? quedaTexto(s) : CALCULANDO', cambia: 'known ? CALCULANDO : quedaTexto(s)', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'estimar(ultimo || {}, faseMs)', cambia: 'estimar(ultimo || { done: 1, total: 2 }, faseMs)', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'aria-valuenow="${percent}"', cambia: 'aria-valuenow="0"', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'width:${percent}%', cambia: 'width:0%', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: '<li class="mt-now">', cambia: '<li>', pruebas: ['./avance.test.js'] },
];
