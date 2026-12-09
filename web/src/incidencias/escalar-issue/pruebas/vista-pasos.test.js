import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aHtml, coincidenciaHtml, destinosHtml, ficherosHtml, fichaHtml, requisitosHtml, tarjetaHtml } from '../ayudantes-vista-pasos.js';
import { DESTINOS } from '../../compartido/constantes-destinos.js';
import { nombresDelGrupo } from './ayudantes-puras.js';
import { ABIERTO_RARO, CONTEXTO, DESARROLLO_RARO, DESTINOS_RAROS, ENCONTRADOS, FICHEROS } from './constantes-puras.js';
import { ISSUE } from './constantes.js';

test('el texto del editor: escapado y cada [imagenN] como su ficha, que no se edita y se arrastra', () => {
  assert.equal(fichaHtml(7), '<span class="rv-chip" data-marca="ficha" contenteditable="false" draggable="true" data-n="7">[imagen7]</span>');
  assert.equal(aHtml('a<b> [imagen2] [imagenx] & "q"'), `a&lt;b&gt; ${fichaHtml(2)} [imagenx] &amp; &quot;q&quot;`);
  assert.equal(aHtml('[imagen1][imagen12]'), `${fichaHtml(1)}${fichaHtml(12)}`);
  assert.deepEqual(['', undefined].map((texto) => aHtml(texto)), ['', '']);
});

test('una tarjeta para elegir: su valor escapado, marcada o no, con lo que lleve dentro', () => {
  assert.equal(tarjetaHtml('linked', 'v"1', true, '<b>x</b>'), '<label class="iss-esc-card" data-marca="tarjeta"><input type="radio" class="iss-sr" name="linked" value="v&quot;1" checked /><b>x</b></label>');
  assert.equal(tarjetaHtml('dest', 'a', false, ''), '<label class="iss-esc-card" data-marca="tarjeta"><input type="radio" class="iss-sr" name="dest" value="a" /></label>');
});

test('cada coincidencia: su clave, el equipo, cuántas esperan, desde cuándo y por qué ha salido; marcada si es la elegida', () => {
  const html = coincidenciaHtml({ ...ENCONTRADOS[0], why: ['Mismo centro', 'Resumen parecido'] }, { linked: 'SISUPAC-9211' }, DESTINOS);
  assert.equal(html, '<label class="iss-esc-card" data-marca="tarjeta"><input type="radio" class="iss-sr" name="linked" value="SISUPAC-9211" checked /><span><b class="iss-mono" data-marca="clave-del-escalado">SISUPAC-9211</b> · SISUPAC · N3 SISU</span><small>Lentitud RFID en packing · 5 issues esperando · abierto el 27/10 09:12</small>\n              <span class="iss-esc-why"><small>Mismo centro · Resumen parecido</small><button type="button" class="rv-link" data-ticket-detail="SISUPAC-9211">Ver detalle</button></span></label>');
  assert.equal(coincidenciaHtml(ABIERTO_RARO, { linked: 'SISUPAC-9211' }, DESTINOS), '<label class="iss-esc-card" data-marca="tarjeta"><input type="radio" class="iss-sr" name="linked" value="T&lt;1&gt;" /><span><b class="iss-mono" data-marca="clave-del-escalado">T&lt;1&gt;</b> · </span><small>A &amp; &quot;B&quot; · 1 issue esperando · abierto el —</small>\n              <span class="iss-esc-why"><small>&lt;w&gt;</small><button type="button" class="rv-link" data-ticket-detail="T&lt;1&gt;">Ver detalle</button></span></label>');
  assert.match(coincidenciaHtml({ ...ABIERTO_RARO, issues: 0, why: [] }, {}, []), /· 0 issues esperando ·[\s\S]*<span class="iss-esc-why"><small><\/small>/);
});

test('los destinos, en cajas por canal: en N3 y en IOP sin el nivel, que ya lo dice la caja; cada uno con su ayuda; fuera del mapa, con su hueco', () => {
  const html = destinosHtml(DESTINOS, { dest: 'returns' });
  assert.deepEqual([...html.matchAll(/<section class="iss-esc-group">\s*<h4>([^<]+)/g)].map(([, titulo]) => titulo), ['N3 por SIGLO', 'N2 por IOP', 'Otros canales', 'Fuera del mapa']);
  assert.deepEqual(nombresDelGrupo(html, 'N3 por SIGLO'), ['SISUPAC · SISU', 'SISUSTOCK · SISU', 'SGAEWMSAP · SGA', 'WOSPAC · SGA', 'ERA']);
  assert.deepEqual(nombresDelGrupo(html, 'N2 por IOP'), ['Courier Support', 'Soporte Returns', 'Stock Solutions', 'Maestros']);
  assert.deepEqual(nombresDelGrupo(html, 'Otros canales'), ['CHANGEMGT · N3', 'Teleco · N2', 'AS400 · N2', 'Operaciones/Implantaciones · N2']);
  assert.deepEqual([...html.matchAll(/name="dest" value="([^"]+)"( checked)?/g)].filter(([, , marcada]) => marcada).map(([, valor]) => valor), ['returns']);
  assert.equal((html.match(/data-dest-help=/g) ?? []).length, DESTINOS.length);
  assert.match(html, /name="dest" value="other" \/><span>Otro equipo, fuera del mapa<\/span><\/label><\/div><label class="iss-field iss-esc-otherbox" for="iss-f-destOther" data-esc-other hidden><input id="iss-f-destOther" name="destOther" value="" placeholder="Equipo o proveedor" aria-label="Equipo o proveedor" \/><\/label><\/div>/);
});

test('los nombres y las claves de los destinos van escapados, y la ayuda lleva el nombre entero', () => {
  const html = destinosHtml(DESTINOS_RAROS, { dest: 'r"1' });
  assert.match(html, /<h4>N3 por SIGLO<\/h4>\s*<div class="iss-esc-dests"><div class="iss-esc-dest"><label class="iss-esc-seg" data-marca="destino"><input type="radio" class="iss-sr" name="dest" value="d&quot;1" \/><span>Des &lt;a&gt;<\/span><\/label><button type="button" class="iss-esc-info" data-dest-help="d&quot;1" aria-label="Qué cubre Des &lt;a&gt; · N3" title="Qué cubre"><svg[^>]*>[\s\S]*?<\/svg><\/button><\/div><\/div>/);
  assert.match(html, /<h4>N2 por IOP<\/h4>\s*<div class="iss-esc-dests"><div class="iss-esc-dest"><label class="iss-esc-seg" data-marca="destino"><input type="radio" class="iss-sr" name="dest" value="r&quot;1" checked \/><span>Ruta &lt;1&gt;<\/span><\/label><button type="button" class="iss-esc-info" data-dest-help="r&quot;1" aria-label="Qué cubre Ruta &lt;1&gt; · N2"/);
  assert.match(html, /<h4>Otros canales<\/h4>\s*<div class="iss-esc-dests"><div class="iss-esc-dest"><label class="iss-esc-seg" data-marca="destino"><input type="radio" class="iss-sr" name="dest" value="c&lt;1&gt;" \/><span>Canal &lt;c&gt; · N2<\/span><\/label><button type="button" class="iss-esc-info" data-dest-help="c&lt;1&gt;" aria-label="Qué cubre Canal &lt;c&gt; · N2"/);
});

test('fuera del mapa, elegido: su hueco a la vista con el nombre escrito, escapado', () => {
  const html = destinosHtml([], { dest: 'other', destOther: 'Equipo "X" <y>' });
  assert.match(html, /<h4>N3 por SIGLO<\/h4>\s*<div class="iss-esc-dests"><\/div>/);
  assert.match(html, /name="dest" value="other" checked \/><span>Otro equipo, fuera del mapa<\/span><\/label><\/div><label class="iss-field iss-esc-otherbox" for="iss-f-destOther" data-esc-other><input id="iss-f-destOther" name="destOther" value="Equipo &quot;X&quot; &lt;y&gt;" /);
});

test('requisitos de desarrollo: la prioridad del Jira en tarjetas (marcada la elegida y señalada la de su criticidad) y lo mínimo en casillas', () => {
  const html = requisitosHtml({ dest: 'sisupac', jiraPriority: 'MEDIUM', mins: 'logs' }, CONTEXTO);
  assert.match(html, /^<section class="iss-esc-req"><h4 data-marca="apartado-de-requisitos">Prioridad del Jira<\/h4>\s*<div class="iss-esc-prios"><label class="iss-esc-card" data-marca="tarjeta"><input type="radio" class="iss-sr" name="jiraPriority" value="BLOCKER" \/><b>Bloqueo<\/b><small>Bug repetitivo, más de 10\.000 uds\. afectadas o mayor incidente<\/small><\/label>/);
  assert.deepEqual([...html.matchAll(/name="jiraPriority" value="([A-Z]+)"( checked)? \/><b>[^<]+<\/b>(<em>La de su criticidad<\/em>)?/g)].map(([, id, marcada, suya]) => [id, Boolean(marcada), Boolean(suya)]), [['BLOCKER', false, false], ['CRITICAL', false, false], ['HIGH', false, true], ['MEDIUM', true, false]]);
  assert.match(html, /<section class="iss-esc-req" data-mins-box><h4 data-marca="apartado-de-requisitos">Lo mínimo para SISUPAC · N3 SISU<\/h4>\s*<ul class="iss-esc-mins"><li><label><input type="checkbox" class="iss-sr" data-min="form" \/><i><svg[^>]*>[\s\S]*?<\/svg><svg[^>]*>[\s\S]*?<\/svg><\/i><span><b>Formulario de SIGLO<\/b>Con el análisis y las evidencias\.<\/span><small data-on>Hecho<\/small><small data-off>Falta<\/small><\/label><\/li>/);
  assert.match(html, /<li class="opt"><label><input type="checkbox" class="iss-sr" data-min="chat" \/>[\s\S]*?<small data-off>Si aplica<\/small><\/label><p class="iss-esc-subject"><code>N3 - &quot;SISUPAC&quot; - INC1 - 100497<\/code><button type="button" class="rv-link" data-copy="N3 - &quot;SISUPAC&quot; - INC1 - 100497">Copiar asunto<\/button><\/p><\/li>/);
  assert.match(html, /<li><label><input type="checkbox" class="iss-sr" data-min="logs" checked \/>[\s\S]*?<small data-off>Falta<\/small><\/label><\/li><\/ul>/);
  assert.equal((html.match(/iss-esc-subject/g) ?? []).length, 1);
  assert.doesNotMatch(html, /<textarea|<input type="hidden" name="jiraPriority"/);
  assert.match(html, /<\/section>\s*<input type="hidden" name="sent" value="" \/>\s*<input type="hidden" name="mins" value="logs" \/>$/);
});

test('sin prioridad elegida, se marca la de su criticidad; los nombres y lo escrito van escapados', () => {
  assert.match(requisitosHtml({ dest: 'sisupac' }, CONTEXTO), /value="HIGH" checked \/><b>Muy importante<\/b><em>La de su criticidad<\/em>/);
  const html = requisitosHtml({ dest: DESARROLLO_RARO.id, jiraPriority: '', mins: 'a"b', sent: '<s>' }, { issue: ISSUE, destinos: [DESARROLLO_RARO] });
  assert.match(html, /<h4 data-marca="apartado-de-requisitos">Lo mínimo para Des &lt;a&gt; · N3<\/h4>/);
  assert.match(html, /<code>N3 - &quot;P&amp;1&quot; - INC1 - 100497<\/code><button type="button" class="rv-link" data-copy="N3 - &quot;P&amp;1&quot; - INC1 - 100497">/);
  assert.match(html, /<input type="hidden" name="sent" value="&lt;s&gt;" \/>\s*<input type="hidden" name="mins" value="a&quot;b" \/>$/);
});

test('sin ticket que lo deje escrito: qué se ha enviado y por dónde, escapado; la prioridad queda oculta', () => {
  const html = requisitosHtml({ dest: 'operaciones', sent: '<x>', jiraPriority: '"p' }, CONTEXTO);
  assert.equal(html, '<section class="iss-field iss-esc-req"><h4 data-marca="apartado-de-requisitos">¿Qué has enviado y por dónde?</h4>\n          <textarea class="rv-ed iss-esc-sent" id="iss-f-sent" name="sent" aria-label="Qué has enviado y por dónde" placeholder="Correo a las 10:12 con logs y captura">&lt;x&gt;</textarea>\n        </section>\n        <input type="hidden" name="jiraPriority" value="&quot;p" />\n        \n        <input type="hidden" name="mins" value="" />');
  assert.match(requisitosHtml({ dest: 'other' }, CONTEXTO), /placeholder="Correo a las 10:12 con logs y captura"><\/textarea>[\s\S]*name="jiraPriority" value="" \/>/);
});

test('con un ticket que no es Jira ni pide nada: no pide nada más, y lo demás va oculto', () => {
  assert.equal(requisitosHtml({ dest: 'maestros' }, CONTEXTO), '<p class="iss-esc-none" data-marca="apartado-de-requisitos">No pide nada más.</p>\n        <input type="hidden" name="jiraPriority" value="" />\n        <input type="hidden" name="sent" value="" />\n        <input type="hidden" name="mins" value="" />');
  assert.match(requisitosHtml({ dest: 'courier', jiraPriority: 'HIGH' }, CONTEXTO), /^<section class="iss-esc-req"><h4 data-marca="apartado-de-requisitos">Prioridad del Jira<\/h4>[\s\S]*<\/section>\s*<input type="hidden" name="sent" value="" \/>/);
});

test('los archivos: las imágenes con su miniatura y su [imagenN]; los demás, en lista; todos con su peso y para quitarlos', () => {
  assert.equal(ficherosHtml(FICHEROS), '<figure class="rv-img" draggable="true" data-img="2" title="cap&quot;1&quot;.png · 1 KB. Arrástrala al texto para colocarla"><img data-marca="miniatura" src="blob:x&quot;y" alt="" /><figcaption data-marca="pie-de-la-miniatura">[imagen2]</figcaption><button type="button" class="rv-img-x" data-file-drop="1" aria-label="Quitar cap&quot;1&quot;.png">×</button></figure><ul class="rv-extras"><li data-marca="otro-archivo"><span>logs &lt;1&gt;.zip</span><small>2 KB</small><button type="button" class="rv-img-x" data-file-drop="0" aria-label="Quitar logs &lt;1&gt;.zip">×</button></li></ul>');
  assert.match(ficherosHtml(FICHEROS.slice(1)), /^<figure[\s\S]*<\/figure>$/);
  assert.match(ficherosHtml(FICHEROS.slice(0, 1)), /^<ul class="rv-extras"><li data-marca="otro-archivo">[\s\S]*<\/li><\/ul>$/);
  assert.equal(ficherosHtml([]), '');
});
