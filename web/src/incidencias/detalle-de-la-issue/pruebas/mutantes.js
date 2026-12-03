const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: '(s ? `', cambia: '(!s ? `', pruebas: R },
  { fichero: F, busca: 's.slice(8, 10)', cambia: 's.slice(8, 9)', pruebas: R },
  { fichero: F, busca: 's.slice(5, 7)', cambia: 's.slice(5, 6)', pruebas: R },
  { fichero: F, busca: 's.slice(11, 16)', cambia: 's.slice(11, 13)', pruebas: R },
  { fichero: F, busca: "` : '—')", cambia: "` : '')", pruebas: R },
  { fichero: F, busca: 'ESTADO[estado] || estado', cambia: 'ESTADO[estado]', pruebas: R },
  { fichero: F, busca: 'ESTADO[estado] || estado', cambia: 'estado', pruebas: R },
];
