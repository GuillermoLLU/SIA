const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: "padStart(2, '0')", cambia: "padStart(1, '0')", pruebas: R },
  { fichero: F, busca: "(s ? `", cambia: "(!s ? `", pruebas: R },
  { fichero: F, busca: 's.slice(8, 10)', cambia: 's.slice(8, 9)', pruebas: R },
  { fichero: F, busca: 's.slice(5, 7)', cambia: 's.slice(5, 6)', pruebas: R },
  { fichero: F, busca: 's.slice(11, 16)', cambia: 's.slice(11, 13)', pruebas: R },
  { fichero: F, busca: "` : '—')", cambia: "` : '')", pruebas: R },
  { fichero: F, busca: 'fecha.getDate()', cambia: 'fecha.getDay()', pruebas: R },
  { fichero: F, busca: 'fecha.getMonth() + 1', cambia: 'fecha.getMonth()', pruebas: R },
  { fichero: F, busca: 'fecha.getHours()', cambia: 'fecha.getMinutes()', pruebas: R },
  { fichero: F, busca: 'fecha.getMinutes()', cambia: 'fecha.getSeconds()', pruebas: R },
  { fichero: F, busca: 'minutos < 60 ?', cambia: 'minutos <= 60 ?', pruebas: R },
  { fichero: F, busca: 'Math.max(0, ', cambia: 'Math.max(-1, ', pruebas: R },
  { fichero: F, busca: 'Math.round(minutos)', cambia: 'Math.floor(minutos)', pruebas: R },
  { fichero: F, busca: 'minutos < 1440 ?', cambia: 'minutos <= 1440 ?', pruebas: R },
  { fichero: F, busca: 'minutos / 60', cambia: 'minutos / 30', pruebas: R },
  { fichero: F, busca: 'minutos / 1440', cambia: 'minutos / 720', pruebas: R },
  { fichero: F, busca: '/ 60000', cambia: '/ 1000', pruebas: R },
  { fichero: F, busca: 'ESTADO[i.status] || i.status', cambia: 'ESTADO[i.status]', pruebas: R },
  { fichero: F, busca: "i.status || '—'", cambia: "'—'", pruebas: R },
  { fichero: F, busca: '.at(-1)?.[0]', cambia: '.at(0)?.[0]', pruebas: R },
  { fichero: F, busca: '|| i.reported', cambia: "|| ''", pruebas: R },
  { fichero: F, busca: "i.status === 'PENDING'", cambia: "i.status !== 'PENDING'", pruebas: R },
  { fichero: F, busca: "MOTIVO[i.reason] || ''", cambia: "MOTIVO[i.reason]", pruebas: R },
];
