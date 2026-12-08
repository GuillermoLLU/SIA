import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mesaHtml, vaciaHtml } from '../ayudantes-vista.js';

test('la mesa: arriba las cifras, debajo las tres columnas en su orden y, a la derecha, el día, la llamada y el histórico', () => {
  const html = mesaHtml({ cifras: '<i>cifras</i>', enCurso: '<i>en curso</i>', seguimiento: '<i>seguimiento</i>', resueltas: '<i>resueltas</i>', dia: '<i>dia</i>', llamada: '<i>llamada</i>', historico: '<i>historico</i>' });
  assert.match(html, /^<div class="iss-page iss-desk-page" data-marca="la-mesa">\s*<div class="iss-desk">\s*<div class="iss-main">\s*<i>cifras<\/i>\s*<div class="iss-cols">\s*<i>en curso<\/i><i>seguimiento<\/i><i>resueltas<\/i>\s*<\/div>\s*<\/div>\s*<aside class="iss-rail">\s*<i>dia<\/i>\s*<i>llamada<\/i>\s*<i>historico<\/i>\s*<\/aside>\s*<\/div>\s*<\/div>$/);
});

test('la mesa vacía: lo dice, cómo se cargan las incidencias y el botón de cargar que le dan', () => {
  assert.match(vaciaHtml('<button data-marca="cargar"></button>'), /^<div class="iss-page">\s*<div class="iss-none" data-marca="mesa-vacia"><b>Aún no hay incidencias<\/b><span>Salen de Remedy si está conectado \(⚙️ Configuración → Conexiones\) y, si no, se cargan con el CSV de la consulta de Remedy \(vale el mismo que el de Métricas\)\.<\/span><button data-marca="cargar"><\/button><\/div><\/div>$/);
});
