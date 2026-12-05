const R = ['./reglas.test.js'];
const C = ['./cifra.test.js'];
const FR = '../ayudantes-reglas.js';
const FV = '../ayudantes-vista.js';

export const MUTANTES = [
  { fichero: FR, busca: 'm < 60 ?', cambia: 'm <= 60 ?', pruebas: R },
  { fichero: FR, busca: 'Math.max(0, Math.round(m))', cambia: 'Math.round(m)', pruebas: R },
  { fichero: FR, busca: 'Math.max(0, Math.round(m))', cambia: 'Math.max(0, Math.floor(m))', pruebas: R },
  { fichero: FR, busca: 'Math.max(0, Math.round(m))', cambia: 'Math.max(0, Math.ceil(m))', pruebas: R },
  { fichero: FR, busca: 'm < 1440 ?', cambia: 'm <= 1440 ?', pruebas: R },
  { fichero: FR, busca: 'Math.round(m / 60)', cambia: 'Math.floor(m / 60)', pruebas: R },
  { fichero: FR, busca: 'Math.round(m / 60)', cambia: 'Math.ceil(m / 60)', pruebas: R },
  { fichero: FR, busca: 'Math.round(m / 1440)', cambia: 'Math.floor(m / 1440)', pruebas: R },
  { fichero: FR, busca: 'Math.round(m / 1440)', cambia: 'Math.ceil(m / 1440)', pruebas: R },
  { fichero: FR, busca: 'historico.onTimePct == null', cambia: 'historico.onTimePct === null', pruebas: R },
  { fichero: FR, busca: 'historico.onTimePct == null', cambia: '!historico.onTimePct', pruebas: R },
  { fichero: FR, busca: 'historico.avgPickMin == null', cambia: 'historico.avgPickMin === null', pruebas: R },
  { fichero: FR, busca: 'historico.avgPickMin == null', cambia: '!historico.avgPickMin', pruebas: R },
  { fichero: FR, busca: ': duracion(historico.avgPickMin)', cambia: ': historico.avgPickMin', pruebas: R },
  { fichero: FV, busca: '<b>${esc(valor)}</b>', cambia: '<b>${valor}</b>', pruebas: C },
  { fichero: FV, busca: 'title="${explicacion}"', cambia: 'title=""', pruebas: C },
  { fichero: FV, busca: '<small>${explicacion}</small>', cambia: '<small></small>', pruebas: C },
];
