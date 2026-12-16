import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marcoHtml } from '../ayudantes-marco.js';
import { pasosHtml } from '../ayudantes-pasos.js';
import { cuerposAlAnadirHtml, cuerposHtml, pieAlAnadirHtml, pieHtml } from '../ayudantes-vista.js';
import { PASOS, PASOS_AL_ANADIR } from '../constantes.js';
import { CANDIDATAS, CERRADA, EN_GRUPO, LOGO, PADRE, SUELTA } from './constantes.js';

const VACIAS = { parents: [], loose: [], history: [], group: null };

test('el marco: el título del paso 1, su issue escapada, la serie de pasos, el logo mientras busca, lo que queda pendiente, el aviso escondido y Cancelar', () => {
  const html = marcoHtml('INC"1', LOGO);
  assert.match(html, /^<form class="iss-act-form iss-rec" data-recurrencia data-paso="1" data-issue="INC&quot;1" novalidate>\s*<header><h3 data-marca="titulo-del-paso">Vincular a un grupo<\/h3><span>INC&quot;1<\/span><\/header>\s*<ol class="iss-rec-steps" data-marca="pasos-de-la-recurrencia">/);
  assert.match(html, /<div class="iss-rec-bodies" data-marca="cuerpo-de-la-recurrencia"><div class="iss-rec-wait" data-marca="buscando"><div class="lock-logo" data-marca="logo"><\/div><\/div><\/div>\s*<div class="iss-rec-busy" data-marca="cargando"><div class="lock-logo" data-marca="logo"><\/div><\/div>/);
  assert.match(html, /<p class="iss-act-note">Se guarda en SIA\. El estado en Remedy, la unión al escalado de Jira y las notas en Remedy quedan pendientes hasta conectarlos\.<\/p>\s*<p class="iss-act-err" data-marca="error-de-la-recurrencia" hidden><\/p>\s*<footer><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><\/footer>/);
  assert.doesNotMatch(html, /Buscar recurrencia|Paso 1 de 3|iss-rec-title/);
});

test('la serie de pasos: cada uno con su número y su nombre; el actual marcado y solo los abiertos se pulsan', () => {
  assert.equal(pasosHtml(PASOS, 2, 2, false), '<ol class="iss-rec-steps" data-marca="pasos-de-la-recurrencia"><li data-estado="abierto" data-ir-a-paso="1"><i>1</i><span>Vincular a un grupo</span></li><li data-estado="actual" aria-current="step"><i>2</i><span>Crear grupo</span></li><li data-estado="cerrado"><i>3</i><span>Buscar antecedentes</span></li></ol>');
  assert.match(pasosHtml(PASOS, 3, 3, true), /<li data-estado="hecho"><i>1<\/i>[\s\S]*<li data-estado="hecho"><i>2<\/i>[\s\S]*<li data-estado="actual" aria-current="step"><i>3<\/i><span>Buscar antecedentes<\/span>/);
});

test('los cuerpos de los tres pasos, solo el primero a la vista, cada uno con su ayuda y sus candidatas escapadas', () => {
  const html = cuerposHtml(CANDIDATAS);
  assert.deepEqual([...html.matchAll(/<section class="iss-rec-body" data-cuerpo="(\d)"( hidden)?>/g)].map(([, paso, oculto]) => [paso, Boolean(oculto)]), [['1', false], ['2', true], ['3', true]]);
  assert.match(html, /<input type="radio" name="parent" value="INC2" data-candidata="INC2">/);
  assert.match(html, /<span class="iss-code">INC2<\/span><span>Pendiente · Alta · Centro 100<\/span><\/span>\s*<span class="iss-rec-text">PDA &lt;sin&gt; red<\/span>\s*<span class="iss-rec-meta">2 hijas · Escalada en SGAEWMSAP-7 · La tiene Luis<\/span>/);
  assert.match(html, /<input type="checkbox" name="child" value="INC3" data-candidata="INC3">[\s\S]*<span>RARO · RARA · Centro —<\/span>[\s\S]*0 hijas · Sin escalar · Sin coger en SIA/);
  assert.match(html, /<label class="iss-field" for="iss-f-problem"><span>Problema que comparten<\/span><textarea id="iss-f-problem" name="problem" rows="3" data-marca="problema-del-grupo"><\/textarea><\/label>/);
  assert.match(html, /<input type="checkbox" name="antecedent" value="INC6" data-candidata="INC6">[\s\S]*Cerrada · Baja · Centro 100[\s\S]*1 hija · Sin escalar/);
  assert.doesNotMatch(html, /<h4/);
});

test('sin candidatas, cada paso lo dice y el 2 no pide el problema', () => {
  const html = cuerposHtml(VACIAS);
  assert.deepEqual([...html.matchAll(/<p class="iss-empty" data-marca="sin-candidatas">([^<]*)<\/p>/g)].map(([, texto]) => texto), ['No hay grupos abiertos.', 'No hay otras incidencias abiertas del mismo módulo sin grupo.', 'No hay grupos cerrados del mismo centro y módulo en la foto.']);
  assert.doesNotMatch(html, /problema-del-grupo/);
});

test('el pie de cada paso: el 1 con Ninguna y Vincular, el 2 con No hay recurrencia y Crear grupo, sin Atrás, y el 3 con Terminar', () => {
  assert.equal(pieHtml(1, { parents: [PADRE], loose: [] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="button" class="lab-btn" data-ir-a-paso="2" data-marca="ninguna">Ninguna</button><button type="submit" class="lab-btn primary" data-marca="vincular">Vincular</button>');
  assert.equal(pieHtml(2, { parents: [], loose: [SUELTA] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="button" class="lab-btn" data-rec-sin data-marca="sin-recurrencia">No hay recurrencia</button><button type="submit" class="lab-btn primary" data-marca="crear-grupo">Crear grupo</button>');
  assert.equal(pieHtml(3, { parents: [], loose: [], history: [CERRADA] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-marca="terminar">Terminar</button>');
  assert.doesNotMatch(pieHtml(1, VACIAS) + pieHtml(2, VACIAS), /vincular|crear-grupo/);
});

test('al añadir al grupo, los cuerpos son el 2, con sus sueltas para marcar y sin problema, y el 3; el pie, Seguir sin añadir y Añadir al grupo, y luego Terminar', () => {
  const cuerpos = cuerposAlAnadirHtml(EN_GRUPO);
  assert.deepEqual([...cuerpos.matchAll(/data-cuerpo="(\d)"/g)].map(([, paso]) => paso), ['2', '3']);
  assert.match(cuerpos, /<section class="iss-rec-body" data-cuerpo="2" hidden><p class="iss-rec-help">Marca las incidencias sin relación del mismo módulo que tienen el mismo problema para añadirlas al grupo de INC&lt;9&gt;: serán sus hijas, pasarán a quien tiene la padre y heredarán sus antecedentes\.<\/p>[\s\S]*data-candidata="INC3"/);
  assert.doesNotMatch(cuerpos, /problema-del-grupo/);
  assert.equal(pieAlAnadirHtml(3, EN_GRUPO), pieHtml(3, EN_GRUPO));
  assert.match(cuerposAlAnadirHtml({ ...EN_GRUPO, group: null }), /al grupo de : serán/);
  assert.equal(pieAlAnadirHtml(2, EN_GRUPO), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="button" class="lab-btn" data-ir-a-paso="3" data-marca="seguir-sin-anadir">Seguir sin añadir</button><button type="submit" class="lab-btn primary" data-marca="anadir-al-grupo">Añadir al grupo</button>');
  assert.doesNotMatch(pieAlAnadirHtml(2, { ...EN_GRUPO, loose: [] }), /anadir-al-grupo/);
  assert.doesNotMatch(cuerposHtml(EN_GRUPO) + pieHtml(2, EN_GRUPO), /anadir-al-grupo|añadirlas al grupo/);
  assert.match(pasosHtml(PASOS_AL_ANADIR, 2, 2, true), /<li data-estado="hecho"><i>1<\/i>[\s\S]*<li data-estado="actual" aria-current="step"><i>2<\/i><span>Añadir al grupo<\/span>/);
});
