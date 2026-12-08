const R = ['./reglas.test.js'];
const P = ['./piezas.test.js'];
const V = ['./vista.test.js'];
const FR = '../ayudantes-reglas.js';
const FP = '../ayudantes-piezas.js';
const FV = '../ayudantes-vista.js';

export const MUTANTES = [
  { fichero: FR, busca: 'EN_CURSO.has(i.status)', cambia: '!EN_CURSO.has(i.status)', pruebas: R },
  { fichero: FR, busca: 'a.reported.localeCompare(b.reported)', cambia: 'b.reported.localeCompare(a.reported)', pruebas: R },
  { fichero: FR, busca: 'i.status === PENDIENTE', cambia: 'i.status !== PENDIENTE', pruebas: R },
  { fichero: FR, busca: 'a.modified.localeCompare(b.modified)', cambia: 'b.modified.localeCompare(a.modified)', pruebas: R },
  { fichero: FR, busca: 'i.status === RESUELTA', cambia: 'i.status !== RESUELTA', pruebas: R },
  { fichero: FR, busca: 'b.resolved.localeCompare(a.resolved)', cambia: 'a.resolved.localeCompare(b.resolved)', pruebas: R },
  { fichero: FR, busca: 'mesa.filter((i) => EN_CURSO', cambia: 'mesa.filter((i) => true || EN_CURSO', pruebas: R },
  { fichero: FR, busca: 'JSON.stringify(nuevos) !== JSON.stringify(viejos) ||', cambia: 'false ||', pruebas: R },
  { fichero: FR, busca: '|| ahora.getMinutes() !== antes.getMinutes()', cambia: '', pruebas: R },
  { fichero: FR, busca: ' || ahora.getMinutes()', cambia: ' && ahora.getMinutes()', pruebas: R },
  { fichero: FR, busca: 'date: cuandoIso(tomada)', cambia: 'date: tomada', pruebas: R },
  { fichero: FR, busca: 'toDateString() !== ahora.toDateString()', cambia: 'toDateString() === ahora.toDateString()', pruebas: R },
  { fichero: FP, busca: 'p.cifras(history, free)', cambia: 'p.cifras(history, 0)', pruebas: P },
  { fichero: FP, busca: 'p.enCurso(enCurso, m.ahora)', cambia: 'p.enCurso(desk, m.ahora)', pruebas: P },
  { fichero: FP, busca: 'mias: pendientes', cambia: 'mias: desk', pruebas: P },
  { fichero: FP, busca: 'escalados: escalations', cambia: 'escalados: null', pruebas: P },
  { fichero: FP, busca: 'p.resueltas(resueltasDe(desk))', cambia: 'p.resueltas(desk)', pruebas: P },
  { fichero: FP, busca: 'cogidasEnSia: history.claimedToday', cambia: 'cogidasEnSia: 0', pruebas: P },
  { fichero: FP, busca: 'enCurso: enCurso.length', cambia: 'enCurso: pendientes.length', pruebas: P },
  { fichero: FP, busca: 'maximo: maxDoing', cambia: 'maximo: 0', pruebas: P },
  { fichero: FP, busca: 'pendientes: pendientes.length', cambia: 'pendientes: enCurso.length', pruebas: P },
  { fichero: FP, busca: 'p.fecha(deCuandoEs(taken, m.ahora), remedy)', cambia: "p.fecha({ date: '', stale: false })", pruebas: P },
  { fichero: FP, busca: 'quedan: Boolean(next)', cambia: 'quedan: true', pruebas: P },
  { fichero: FP, busca: 'puedeCoger: canTake', cambia: 'puedeCoger: true', pruebas: P },
  { fichero: FP, busca: 'p.historico(history.weeks)', cambia: 'p.historico([])', pruebas: P },
  { fichero: FV, busca: '${enCurso}${seguimiento}${resueltas}', cambia: '${resueltas}${seguimiento}${enCurso}', pruebas: V },
  { fichero: FV, busca: '${cargar}', cambia: '', pruebas: V },
  { fichero: '../ayudantes-bridge.js', busca: "'/issues'", cambia: "'/issue'", pruebas: ['./bridge.test.js'] },
  { fichero: FP, busca: 'm.ahora), remedy)', cambia: 'm.ahora))', pruebas: P },
];
