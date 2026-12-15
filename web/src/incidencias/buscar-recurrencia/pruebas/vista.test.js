import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buscandoHtml, paso1Html, paso2Html, paso3Html } from '../ayudantes-vista.js';
import { CERRADA, PADRE, SUELTA } from './constantes.js';

test('el marco: su issue escapada, en qué paso va, lo que queda pendiente, el aviso escondido y Cancelar', () => {
  const html = buscandoHtml('INC"1');
  assert.match(html, /^<form class="iss-act-form iss-rec" data-recurrencia data-paso="1" data-issue="INC&quot;1" novalidate>\s*<header><h3>Buscar recurrencia<\/h3><span>INC&quot;1 · Paso 1 de 3<\/span><\/header>/);
  assert.match(html, /<p class="iss-rec-wait" data-marca="buscando">Buscando en la foto…<\/p>/);
  assert.match(html, /<p class="iss-act-note">Se guarda en SIA\. El estado en Remedy, la unión al escalado de Jira y las notas en Remedy quedan pendientes hasta conectarlos\.<\/p>\s*<p class="iss-act-err" data-marca="error-de-la-recurrencia" hidden><\/p>\s*<footer><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><\/footer>/);
});

test('paso 1: las padres para elegir una, con sus datos escapados, Ninguna y Vincular', () => {
  const html = paso1Html('INC1', [PADRE]);
  assert.match(html, /<h4 class="iss-rec-title">Grupos existentes del mismo módulo<\/h4>/);
  assert.match(html, /<input type="radio" name="parent" value="INC2" data-candidata="INC2">/);
  assert.match(html, /<span class="iss-code">INC2<\/span><span>Pendiente · Alta · Centro 100<\/span><\/span>\s*<span class="iss-rec-text">PDA &lt;sin&gt; red<\/span>\s*<span class="iss-rec-meta">2 hijas · Escalada en SGAEWMSAP-7 · La tiene Luis<\/span>/);
  assert.match(html, /<button type="button" class="lab-btn" data-rec-ninguna data-marca="ninguna">Ninguna<\/button><button type="submit" class="lab-btn primary" data-marca="vincular">Vincular<\/button><\/footer>/);
});

test('paso 1 sin padres: lo dice y solo deja seguir', () => {
  const html = paso1Html('INC1', []);
  assert.match(html, /<p class="iss-empty" data-marca="sin-candidatas">No hay grupos abiertos del mismo módulo\.<\/p>/);
  assert.doesNotMatch(html, /data-marca="vincular"/);
});

test('paso 2: las sueltas para marcar, el problema, No hay recurrencia y Crear grupo; los datos que no se conocen, tal cual o con raya', () => {
  const html = paso2Html('INC1', [SUELTA]);
  assert.match(html, /data-paso="2"/);
  assert.match(html, /<input type="checkbox" name="child" value="INC3" data-candidata="INC3">/);
  assert.match(html, /<span>RARO · RARA · Centro —<\/span>[\s\S]*0 hijas · Sin escalar · Sin coger en SIA/);
  assert.match(html, /<label class="iss-field" for="iss-f-problem"><span>Problema que comparten<\/span><textarea id="iss-f-problem" name="problem" rows="3" data-marca="problema-del-grupo"><\/textarea><\/label>/);
  assert.match(html, /<button type="button" class="lab-btn" data-rec-sin data-marca="sin-recurrencia">No hay recurrencia<\/button><button type="submit" class="lab-btn primary" data-marca="crear-grupo">Crear grupo<\/button>/);
});

test('paso 2 sin sueltas: lo dice, sin problema ni Crear grupo', () => {
  const html = paso2Html('INC1', []);
  assert.match(html, /No hay otras incidencias abiertas del mismo módulo sin grupo\./);
  assert.doesNotMatch(html, /problema-del-grupo|crear-grupo/);
});

test('paso 3: los antecedentes para marcar y Terminar; sin ninguno, lo dice', () => {
  const html = paso3Html('INC1', [CERRADA]);
  assert.match(html, /data-paso="3"/);
  assert.match(html, /<input type="checkbox" name="antecedent" value="INC6" data-candidata="INC6">[\s\S]*Cerrada · Baja · Centro 100[\s\S]*1 hija · Sin escalar/);
  assert.match(html, /<button type="submit" class="lab-btn primary" data-marca="terminar">Terminar<\/button>/);
  assert.match(paso3Html('INC1', []), /No hay grupos cerrados del mismo centro y módulo en la foto\./);
});
