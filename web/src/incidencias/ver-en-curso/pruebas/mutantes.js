const R = ['./fila.test.js'];
const F = '../ayudantes-vista.js';

export const MUTANTES = [
  { fichero: F, busca: 'data-id="${esc(i.id)}"', cambia: 'data-id="${i.id}"', pruebas: R },
  { fichero: F, busca: '${criticidadHtml(i.priority)}', cambia: '', pruebas: R },
  { fichero: F, busca: "${esc(i.center || '—')}", cambia: '${esc(i.center)}', pruebas: R },
  { fichero: F, busca: "${esc(i.center || '—')}", cambia: "${i.center || '—'}", pruebas: R },
  { fichero: F, busca: '${origenHtml(i)}', cambia: '', pruebas: R },
  { fichero: F, busca: '${traspasadaHtml(i.transferred)}', cambia: '', pruebas: R },
  { fichero: F, busca: 'hace ${hace(i.reported, ahora)}', cambia: '${hace(i.reported, ahora)}', pruebas: R },
  { fichero: F, busca: '<span class="iss-text">${esc(i.text)}</span>', cambia: '<span class="iss-text">${i.text}</span>', pruebas: R },
];
