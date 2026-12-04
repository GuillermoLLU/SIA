const R = ['./fila.test.js'];
const F = '../ayudantes-vista.js';
const V = ['./vista.test.js'];
const E = '../ver-en-curso.js';
const C = '../constantes.js';

export const MUTANTES = [
  { fichero: F, busca: 'data-id="${esc(i.id)}"', cambia: 'data-id="${i.id}"', pruebas: R },
  { fichero: F, busca: '${criticidadHtml(i.priority)}', cambia: '', pruebas: R },
  { fichero: F, busca: "${esc(i.center || '—')}", cambia: '${esc(i.center)}', pruebas: R },
  { fichero: F, busca: "${esc(i.center || '—')}", cambia: "${i.center || '—'}", pruebas: R },
  { fichero: F, busca: '${origenHtml(i)}', cambia: '', pruebas: R },
  { fichero: F, busca: '${traspasadaHtml(i.transferred)}', cambia: '', pruebas: R },
  { fichero: F, busca: 'hace ${hace(i.reported, ahora)}', cambia: '${hace(i.reported, ahora)}', pruebas: R },
  { fichero: F, busca: '<span class="iss-text">${esc(i.text)}</span>', cambia: '<span class="iss-text">${i.text}</span>', pruebas: R },
  { fichero: E, busca: 'issues.slice(0, A_LA_VISTA)', cambia: 'issues', pruebas: V },
  { fichero: E, busca: '<span>${issues.length}</span>', cambia: '<span>${Math.min(issues.length, A_LA_VISTA)}</span>', pruebas: V },
  { fichero: E, busca: "|| `<p class=\"iss-empty\">${VACIA}</p>`", cambia: "|| ''", pruebas: V },
  { fichero: E, busca: ' data-marca="en-curso"', cambia: '', pruebas: V },
  { fichero: E, busca: 'data-list="doing"', cambia: 'data-list=""', pruebas: V },
  { fichero: E, busca: '<h3>En curso</h3>', cambia: '<h3></h3>', pruebas: V },
  { fichero: C, busca: 'A_LA_VISTA = 12', cambia: 'A_LA_VISTA = 13', pruebas: V },
  { fichero: C, busca: 'A_LA_VISTA = 12', cambia: 'A_LA_VISTA = 11', pruebas: V },
  { fichero: E, busca: 'filaHtml(i, ahora)', cambia: 'filaHtml(i)', pruebas: V },
];
