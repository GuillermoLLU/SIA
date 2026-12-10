const R = ['./reglas.test.js'];
const S = ['./semanas.test.js'];
const FR = '../ayudantes-reglas.js';
const FV = '../ayudantes-vista.js';

export const MUTANTES = [
  { fichero: FR, busca: 'Math.max(5,', cambia: 'Math.max(4,', pruebas: R },
  { fichero: FR, busca: 'Math.max(5,', cambia: 'Math.max(6,', pruebas: R },
  { fichero: FR, busca: 'Math.max(5, ...semanas.map((s) => s.sga + s.sisu))', cambia: 'Math.max(5, ...semanas.map((s) => s.sga))', pruebas: R },
  { fichero: FR, busca: 'total: s.sga + s.sisu', cambia: 'total: s.sga', pruebas: R },
  { fichero: FR, busca: 'sgaPct: s.sga / techo * 100', cambia: 'sgaPct: s.sga / techo', pruebas: R },
  { fichero: FR, busca: 'sisuPct: s.sisu / techo * 100', cambia: 'sisuPct: s.sga / techo * 100', pruebas: R },
  { fichero: FR, busca: '{ ...s, total', cambia: '{ total', pruebas: R },
  { fichero: FR, busca: 'semanas.some((s) => s.sga + s.sisu)', cambia: 'semanas.some((s) => s.sga)', pruebas: R },
  { fichero: FR, busca: 'semanas.some(', cambia: 'semanas.every(', pruebas: R },
  { fichero: FR, busca: '${+semana.slice(8)}', cambia: '${semana.slice(8)}', pruebas: R },
  { fichero: FR, busca: '${+semana.slice(5, 7)}`;', cambia: '${semana.slice(5, 7)}`;', pruebas: R },
  { fichero: FR, busca: '`${semana.slice(8)}/', cambia: '`${+semana.slice(8)}/', pruebas: R },
  { fichero: FR, busca: '/${semana.slice(5, 7)}`', cambia: '/${+semana.slice(5, 7)}`', pruebas: R },
  { fichero: FV, busca: '${esc(diaConCerosDe(week))}', cambia: '${diaConCerosDe(week)}', pruebas: S },
  { fichero: FV, busca: ': ${esc(total)}', cambia: ': ${total}', pruebas: S },
  { fichero: FV, busca: 'SGA ${esc(sga)}', cambia: 'SGA ${sga}', pruebas: S },
  { fichero: FV, busca: 'SISU ${esc(sisu)}', cambia: 'SISU ${sisu}', pruebas: S },
  { fichero: FV, busca: '<span>${diaDe(week)}</span>', cambia: '<span>${diaConCerosDe(week)}</span>', pruebas: S },
  { fichero: FV, busca: 'width:${sgaPct}%', cambia: 'width:${sisuPct}%', pruebas: S },
  { fichero: FV, busca: 'width:${sisuPct}%', cambia: 'width:${sgaPct}%', pruebas: S },
  { fichero: FV, busca: '<small>${esc(total || \'\')}</small>', cambia: '<small>${esc(total)}</small>', pruebas: S },
  { fichero: FV, busca: '<small>${esc(total || \'\')}</small>', cambia: '<small>${total || \'\'}</small>', pruebas: S },
  { fichero: FV, busca: 'últimas ${semanas.length} semanas', cambia: 'últimas semanas', pruebas: S },
];
