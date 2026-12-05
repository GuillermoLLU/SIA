import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formularioHtml } from '../ayudantes-vista.js';
import { ISSUE, ISSUE_CRITICA, ISSUE_RARA, ISSUE_SIN_DATOS, ISSUE_VACIA } from './constantes.js';

test('la ventana: la original a la izquierda con su texto y la nueva a la derecha, vacía; abajo, la pista, el hueco del error y el botón para generar', () => {
  const html = formularioHtml(ISSUE);
  assert.match(html, /^<form class="iss-act-form sp" data-act-form="split" novalidate>/);
  assert.match(html, /<header><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><h3>Dividir INC1 en dos<\/h3><span>Mismos datos · descripción repartida<\/span><\/header>/);
  const [original, nueva] = html.split('<section').slice(1);
  assert.match(original, /^ class="sp-col" aria-label="La issue original">/);
  assert.match(original, /<h4>Original <small>INC1<\/small><\/h4>/);
  assert.match(original, /<div class="sp-row"><input class="sp-ttl" name="keepTitle" value="Etiquetas &lt;en blanco&gt; y voz" aria-label="Título de la original" autocomplete="off" \/><dl class="sp-facts">[\s\S]*?<\/dl><\/div>/);
  assert.match(original, /<label class="sp-lbl" for="sp-keep-desc">Lo que dice el centro<\/label>/);
  assert.match(original, /<textarea class="sp-desc" id="sp-keep-desc" name="keepDesc" placeholder=" " spellcheck="false">Uno: la impresora.\n\nDos: el picking &lt;por voz&gt;.<\/textarea>/);
  assert.doesNotMatch(original, /sp-empty/);
  assert.match(nueva, /^ class="sp-col new" aria-label="La issue nueva">/);
  assert.match(nueva, /<h4>Nueva <small>INC por generar<\/small><\/h4>/);
  assert.match(nueva, /name="newTitle" value="Etiquetas &lt;en blanco&gt; y voz" aria-label="Título de la nueva"/);
  assert.match(nueva, /<label class="sp-lbl" for="sp-new-desc">/);
  assert.match(nueva, /<textarea class="sp-desc" id="sp-new-desc" name="newDesc" placeholder=" " spellcheck="false"><\/textarea>\s*<p class="sp-empty" aria-hidden="true"><b>Pega aquí el segundo problema<\/b>Córtalo de la original y reescríbelo como haga falta<\/p>/);
  assert.match(html, /<footer><span class="sp-hint">Selecciona en la original lo del segundo problema, córtalo y pégalo en la nueva<\/span><p class="iss-act-err" data-marca="error-de-dividir" hidden><\/p><button type="submit" class="lab-btn primary" data-marca="generar-division">Actualizar y generar<\/button><\/footer>/);
});

test('el centro y la criticidad, iguales en las dos columnas; nada más de la issue', () => {
  const html = formularioHtml(ISSUE_CRITICA);
  const datos = html.match(/<dl class="sp-facts">[\s\S]*?<\/dl>/g);
  assert.equal(datos.length, 2);
  assert.equal(datos[0], datos[1]);
  assert.match(datos[0], /<div><dt>Centro<\/dt><dd><span class="iss-code">100533<\/span><\/dd><\/div>\s*<div class="k-sev CRITICAL"><dt>Criticidad<\/dt><dd>Crítica<\/dd><\/div>/);
  assert.doesNotMatch(html, /Origen|Estado|Grupo|Categoría|SISU|En curso|AYS SOPORTE|ECOM › SGA/);
});

test('cada criticidad con su nombre; una que no se conoce, tal cual', () => {
  assert.deepEqual(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'OTRA'].map((priority) => formularioHtml({ ...ISSUE, priority }).match(/<dt>Criticidad<\/dt><dd>([^<]*)<\/dd>/)[1]), ['Crítica', 'Alta', 'Media', 'Baja', 'OTRA']);
});

test('sin centro, criticidad, título ni texto: una raya donde va un dato y lo demás vacío', () => {
  for (const issue of [ISSUE_VACIA, ISSUE_SIN_DATOS]) {
    const html = formularioHtml(issue);
    assert.match(html, /<div><dt>Centro<\/dt><dd><span class="iss-code">—<\/span><\/dd><\/div>\s*<div class="k-sev "><dt>Criticidad<\/dt><dd>—<\/dd><\/div>/);
    assert.match(html, /name="keepTitle" value=""/);
    assert.match(html, /name="newTitle" value=""/);
    assert.match(html, /name="keepDesc" placeholder=" " spellcheck="false"><\/textarea>/);
  }
});

test('todo lo que viene de la issue va escapado', () => {
  const html = formularioHtml(ISSUE_RARA);
  assert.match(html, /<h3>Dividir INC&lt;4&gt; en dos<\/h3>/);
  assert.match(html, /<h4>Original <small>INC&lt;4&gt;<\/small><\/h4>/);
  assert.match(html, /name="keepTitle" value="it's &quot;x&quot;"/);
  assert.match(html, /<span class="iss-code">a&quot;b<\/span>/);
  assert.match(html, /<div class="k-sev RARA&quot;"><dt>Criticidad<\/dt><dd>RARA&quot;<\/dd><\/div>/);
  assert.match(html, /name="keepDesc" placeholder=" " spellcheck="false">&lt;script&gt;<\/textarea>/);
  assert.doesNotMatch(html, /<script>/);
});
