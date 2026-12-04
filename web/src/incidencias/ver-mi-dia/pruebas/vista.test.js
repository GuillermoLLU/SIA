import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diaHtml } from '../ver-mi-dia.js';
import { dia, hoy } from './ayudantes-puras.js';

test('la tarjeta: su título con la fecha que le dan, las resueltas frente al objetivo por origen, la barra, las cuentas y el botón que le dan', () => {
  assert.equal(diaHtml(dia()), `<section class="iss-card iss-today" data-marca="mi-dia">
          <div class="iss-card-h"><h3>Hoy</h3><button data-marca="fecha"></button></div>
          <div class="iss-big"><b>10</b><span>resueltas · objetivo 15–20<br>7 de SGA · 3 de SISU</span></div>
          <div class="iss-progress" role="img" aria-label="10 de 20"><i style="width:50%"></i><em style="left:75%"></em></div>
          <dl><dt>Cogidas en SIA</dt><dd>4</dd><dt>En curso</dt><dd>2 <small>/ 5</small></dd><dt>Pendientes de terceros</dt><dd>1</dd></dl>
          <button data-marca="coger"></button>
        </section>`);
});

test('sin nada hecho: ceros y la barra vacía; pasado el objetivo, la barra llena', () => {
  assert.match(diaHtml(dia({ hoy: hoy({ resolved: 0, sga: 0, sisu: 0 }), cogidasEnSia: 0, enCurso: 0, pendientes: 0 })), /<b>0<\/b><span>resueltas · objetivo 15–20<br>0 de SGA · 0 de SISU<\/span>[^]*aria-label="0 de 20"><i style="width:0%"><\/i>[^]*<dd>0<\/dd><dt>En curso<\/dt><dd>0 <small>\/ 5<\/small><\/dd><dt>Pendientes de terceros<\/dt><dd>0<\/dd>/);
  assert.match(diaHtml(dia({ hoy: hoy({ resolved: 31 }) })), /aria-label="31 de 20"><i style="width:100%"><\/i>/);
});

test('sin fecha ni botón, la tarjeta va sin ellos', () => {
  assert.match(diaHtml(dia({ fecha: '', boton: '' })), /<h3>Hoy<\/h3><\/div>[^]*<\/dl>\s*<\/section>$/);
});

test('lo que viene del bridge se escapa al pintarlo', () => {
  const html = diaHtml(dia({ hoy: hoy({ resolved: '<b>', sga: '"', sisu: '&' }), cogidasEnSia: '<i>', maximo: '<u>' }));
  assert.deepEqual([html.match(/<div class="iss-big"><b>(.*?)<\/b><span>.*?<br>(.*?) de SGA · (.*?) de SISU/).slice(1), html.match(/aria-label="(.*?) de 20"/)[1], html.match(/<dt>Cogidas en SIA<\/dt><dd>(.*?)<\/dd>/)[1], html.match(/<small>\/ (.*?)<\/small>/)[1]], [['&lt;b&gt;', '&quot;', '&amp;'], '&lt;b&gt;', '&lt;i&gt;', '&lt;u&gt;']);
});
