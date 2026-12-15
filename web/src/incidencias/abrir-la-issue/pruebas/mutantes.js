const R = ['./reglas.test.js'];
const P = ['./partes.test.js'];
const FR = '../ayudantes-reglas.js';
const FP = '../ayudantes-partes.js';

export const MUTANTES = [
  { fichero: FR, busca: 'issue.claimedBy && ', cambia: '', pruebas: R },
  { fichero: FR, busca: 'd.id === issue.id && d.claimed', cambia: 'd.id === issue.id', pruebas: R },
  { fichero: FR, busca: 'd.id === issue.id && d.claimed', cambia: 'd.claimed', pruebas: R },
  { fichero: FR, busca: 'mesa?.desk.some(', cambia: 'mesa?.desk.every(', pruebas: R },
  { fichero: FP, busca: 'i.status === PENDIENTE', cambia: 'i.status !== PENDIENTE', pruebas: P },
  { fichero: FP, busca: 'esMia(i, a.laMesa())', cambia: 'true', pruebas: P },
  { fichero: FP, busca: 'a.seguimiento.mostrar(i, timeline)', cambia: 'a.seguimiento.mostrar(i, [])', pruebas: P },
  { fichero: FP, busca: 'delMismoCentro: sameCenter', cambia: 'delMismoCentro: []', pruebas: P },
  { fichero: FP, busca: 'p.barra(i.id)', cambia: 'p.barra(null)', pruebas: P },
  { fichero: FP, busca: 'p.datos(i, ahora)', cambia: 'p.datos(i, null)', pruebas: P },
  { fichero: FP, busca: 'p.relacionadas(i, sameCenter, family, mia, isNew, ahora)', cambia: 'p.relacionadas(i, [], family, mia, isNew, ahora)', pruebas: P },
  { fichero: FP, busca: 'p.relacionadas(i, sameCenter, family, mia, isNew, ahora)', cambia: 'p.relacionadas(i, sameCenter, null, mia, isNew, ahora)', pruebas: P },
  { fichero: FP, busca: 'p.relacionadas(i, sameCenter, family, mia, isNew, ahora)', cambia: 'p.relacionadas(i, sameCenter, family, true, isNew, ahora)', pruebas: P },
  { fichero: FP, busca: 'p.relacionadas(i, sameCenter, family, mia, isNew, ahora)', cambia: 'p.relacionadas(i, sameCenter, family, mia, true, ahora)', pruebas: P },
  { fichero: FP, busca: 'p.cabecera(i, mia)', cambia: 'p.cabecera(i, true)', pruebas: P },
  { fichero: FP, busca: 'p.grandes(i, ahora, mia)', cambia: 'p.grandes(i, ahora, true)', pruebas: P },
  { fichero: FP, busca: "p.grandes(i, ahora, mia) : ''", cambia: "p.grandes(i, ahora, mia) : 'x'", pruebas: P },
  { fichero: '../ayudantes-bridge.js', busca: 'api(deLaIssue(id))', cambia: "api(deLaIssue(''))", pruebas: ['./bridge.test.js'] },
];
