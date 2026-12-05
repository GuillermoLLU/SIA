export const MUTANTES = [
  { fichero: '../ayudantes-avance.js', busca: 'Math.max(usual - ms / 1000, usual * 0.15)', cambia: 'Math.min(usual - ms / 1000, usual * 0.15)', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'usual * 0.15', cambia: 'usual * 0.1', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'usual - ms / 1000', cambia: 'usual - ms / 100', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'Math.min(99,', cambia: 'Math.min(100,', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'Math.floor((100', cambia: 'Math.ceil((100', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: '(elapsed + s * 1000)', cambia: '(elapsed + s * 100)', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'if (s < 10)', cambia: 'if (s <= 10)', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'if (s < 60)', cambia: 'if (s <= 60)', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'Math.ceil(s / 5) * 5', cambia: 'Math.round(s / 5) * 5', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'Math.round(s / 60)', cambia: 'Math.ceil(s / 60)', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-avance.js', busca: 'min === 1', cambia: 'min !== 1', pruebas: ['./avance.test.js'] },
  { fichero: '../ayudantes-bridge.js', busca: "'/metrics/progress'", cambia: "'/metrics'", pruebas: ['./bridge.test.js'] },
];
