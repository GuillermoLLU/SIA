const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: "padStart(2, '0')", cambia: "padStart(1, '0')", pruebas: R },
  { fichero: F, busca: 'fecha.getDate()', cambia: 'fecha.getDay()', pruebas: R },
  { fichero: F, busca: 'fecha.getMonth() + 1', cambia: 'fecha.getMonth()', pruebas: R },
  { fichero: F, busca: 'fecha.getHours()', cambia: 'fecha.getMinutes()', pruebas: R },
  { fichero: F, busca: 'fecha.getMinutes()', cambia: 'fecha.getSeconds()', pruebas: R },
  { fichero: F, busca: 'minutos < 60 ?', cambia: 'minutos <= 60 ?', pruebas: R },
  { fichero: F, busca: 'Math.max(0, ', cambia: 'Math.max(-1, ', pruebas: R },
  { fichero: F, busca: 'Math.round(minutos)', cambia: 'Math.floor(minutos)', pruebas: R },
  { fichero: F, busca: 'Math.round(minutos)', cambia: 'Math.ceil(minutos)', pruebas: R },
  { fichero: F, busca: 'minutos < 1440 ?', cambia: 'minutos <= 1440 ?', pruebas: R },
  { fichero: F, busca: 'Math.round(minutos / 60)', cambia: 'Math.floor(minutos / 60)', pruebas: R },
  { fichero: F, busca: 'Math.round(minutos / 60)', cambia: 'Math.ceil(minutos / 60)', pruebas: R },
  { fichero: F, busca: 'minutos / 60', cambia: 'minutos / 30', pruebas: R },
  { fichero: F, busca: 'Math.round(minutos / 1440)', cambia: 'Math.floor(minutos / 1440)', pruebas: R },
  { fichero: F, busca: 'Math.round(minutos / 1440)', cambia: 'Math.ceil(minutos / 1440)', pruebas: R },
  { fichero: F, busca: 'minutos / 1440', cambia: 'minutos / 720', pruebas: R },
  { fichero: F, busca: '/ 60000', cambia: '/ 1000', pruebas: R },
  { fichero: F, busca: "s.replace(' ', 'T')", cambia: 's', pruebas: R },
  { fichero: F, busca: "split('|')", cambia: "split(',')", pruebas: R },
  { fichero: F, busca: 'x.trim()', cambia: 'x', pruebas: R },
];
