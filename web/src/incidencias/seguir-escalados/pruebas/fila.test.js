import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filaDelEquipoHtml, filaMiaHtml } from '../ayudantes-fila.js';
import { issue } from './ayudantes.js';
import { AHORA, ESCALADO, JIRA_ABIERTO, TRASPASO } from './constantes.js';

test('una mía: la criticidad, el centro, el origen, el motivo, el texto escapado y los días sin moverse, con la fecha al pasar por encima', () => {
  const html = filaMiaHtml(issue(), AHORA);
  assert.match(html, /^<div class="iss-esc-row"><button class="iss-item" data-id="INC1">/);
  assert.match(html, /<span class="iss-sev HIGH">Alta<\/span><span class="iss-code">100<\/span><span class="iss-origin">SGA<\/span><span class="iss-reason">Proveedor<\/span><\/span>/);
  assert.match(html, /<span class="iss-text">PDA &lt;x&gt;<\/span><span class="iss-still late" title="Sin moverse desde el 22\/10 09:00"><b>7 días<\/b> sin moverse<\/span>/);
  assert.doesNotMatch(html, /data-desk-transfer/);
});

test('una mía cogida en SIA lleva «Traspasar»; una solo asignada en Remedy, no', () => {
  assert.match(filaMiaHtml(issue({ claimed: true }), AHORA), /<div class="iss-esc-acts"><button type="button" data-desk-transfer="INC1">Traspasar<\/button><\/div><\/div>$/);
  assert.doesNotMatch(filaMiaHtml(issue({ claimed: false }), AHORA), /data-desk-transfer/);
});

test('con Jira, su clave y su estado en lugar del motivo; un estado que no se conoce, tal cual', () => {
  assert.match(filaMiaHtml(issue({ jira: JIRA_ABIERTO }), AHORA), /<span class="iss-jira open" title="Jira Abierto">SISUPAC-1<i>Abierto<\/i><\/span>/);
  assert.match(filaMiaHtml(issue({ jira: { key: 'X-1', state: 'raro' } }), AHORA), /<span class="iss-jira raro" title="Jira raro">X-1<i>raro<\/i><\/span>/);
});

test('sin motivo no dice a quién espera; un motivo, una criticidad o un centro que no se conocen, tal cual o con raya; de SISU, marcada', () => {
  const html = filaMiaHtml(issue({ reason: '', priority: 'URGENT', center: '', sisu: true }), AHORA);
  assert.match(html, /<span class="iss-sev URGENT">URGENT<\/span><span class="iss-code">—<\/span><span class="iss-origin sisu">SISU<\/span><\/span>/);
  assert.match(filaMiaHtml(issue({ reason: 'OTRO' }), AHORA), /<span class="iss-reason">OTRO<\/span>/);
});

test('traspasada: la marca y, en el icono, quién, cuándo y por qué, escapado; sin quién ni por qué, lo dice', () => {
  const html = filaMiaHtml(issue({ transferred: TRASPASO }), AHORA);
  assert.match(html, /<span class="iss-tag-handed">Traspasada<\/span><span class="iss-tip" data-marca="traspaso" tabindex="0" aria-label="De Luis &lt;x&gt;: Es de &lt;tu&gt; centro\.">/);
  assert.match(html, /<b>Luis &lt;x&gt;<\/b> te la traspasó el 29\/10 10:30<i>Es de &lt;tu&gt; centro\.<\/i>/);
  const sinDatos = filaMiaHtml(issue({ transferred: { from: '', at: TRASPASO.at, reason: null } }), AHORA);
  assert.match(sinDatos, /aria-label="De alguien: sin motivo"[^]*<b>Alguien<\/b> te la traspasó el 29\/10 10:30<\/span>/);
});

test('un escalado de otro: su dueño escapado, el Jira enlazado y «Reasignar», debajo de los días', () => {
  const html = filaDelEquipoHtml(ESCALADO, AHORA);
  assert.match(html, /<span class="iss-origin">SGA<\/span><span class="iss-owner">Luis &lt;x&gt;<\/span><span class="iss-jira open"/);
  assert.match(html, /<div class="iss-esc-acts"><a href="https:\/\/jira\/browse\/SISUPAC-1" target="_blank" rel="noopener" title="Abrir SISUPAC-1 en Jira">Jira ↗<\/a><button type="button" data-esc-reassign="INC1">Reasignar<\/button><\/div><\/div>$/);
});

test('un escalado mío dice «Tuya» y no se reasigna; sin base de Jira, sin enlace; sin dueño, lo dice', () => {
  const mio = filaDelEquipoHtml({ ...ESCALADO, mine: true, jira: { key: 'SISUPAC-1', state: 'open' } }, AHORA);
  assert.match(mio, /<span class="iss-owner mine">Tuya<\/span>/);
  assert.match(mio, /<\/button><\/div>$/);
  assert.doesNotMatch(mio, /data-esc-reassign|<a /);
  assert.match(filaDelEquipoHtml({ ...ESCALADO, owner: '', jira: { key: 'SISUPAC-1', state: 'open' } }, AHORA), /<span class="iss-owner">Sin dueño<\/span>[^]*<div class="iss-esc-acts"><button type="button" data-esc-reassign="INC1">/);
});
