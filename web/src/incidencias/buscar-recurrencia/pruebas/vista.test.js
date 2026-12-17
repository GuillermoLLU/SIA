import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marcoHtml } from '../ayudantes-marco.js';
import { pasosHtml } from '../ayudantes-pasos.js';
import { cuerposHtml, pieHtml } from '../ayudantes-vista.js';
import { CANDIDATAS, CERRADA, LOGO, PADRE, SUELTA } from './constantes.js';

const VACIAS = { parents: [], loose: [], history: [] };

test('el marco: el título del paso 1, su issue escapada, la serie de pasos, el logo mientras busca, lo que queda pendiente, el aviso escondido y Cancelar arriba a la derecha', () => {
  const html = marcoHtml('INC"1', LOGO);
  assert.match(html, /^<form class="iss-act-form iss-rec" data-recurrencia data-paso="1" data-issue="INC&quot;1" novalidate>\s*<header><h3 data-marca="titulo-del-paso">Vincular a un grupo<\/h3><span>INC&quot;1<\/span><div class="iss-rec-actions" data-marca="botones-del-paso"><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><\/div><\/header>\s*<ol class="iss-rec-steps" data-marca="pasos-de-la-recurrencia">/);
  assert.match(html, /<div class="iss-rec-bodies" data-marca="cuerpo-de-la-recurrencia"><div class="iss-rec-wait" data-marca="buscando"><div class="lock-logo" data-marca="logo"><\/div><\/div><\/div>\s*<div class="iss-rec-busy" data-marca="cargando"><div class="lock-logo" data-marca="logo"><\/div><\/div>/);
  assert.match(html, /<p class="iss-act-note">Se guarda en SIA\. El estado en Remedy, la unión al escalado de Jira y las notas en Remedy quedan pendientes hasta conectarlos\.<\/p>\s*<p class="iss-act-err" data-marca="error-de-la-recurrencia" hidden><\/p>\s*<\/form>$/);
  assert.doesNotMatch(html, /Buscar recurrencia|Paso 1 de 3|iss-rec-title/);
});

test('la serie de pasos: cada uno con su número y su nombre; el actual marcado y solo los abiertos se pulsan', () => {
  assert.equal(pasosHtml(2, 2, false), '<ol class="iss-rec-steps" data-marca="pasos-de-la-recurrencia"><li data-estado="abierto" data-ir-a-paso="1"><i>1</i><span>Vincular a un grupo</span></li><li data-estado="actual" aria-current="step"><i>2</i><span>Crear grupo</span></li><li data-estado="cerrado"><i>3</i><span>Buscar antecedentes</span></li></ol>');
  assert.match(pasosHtml(3, 3, true), /<li data-estado="hecho"><i>1<\/i>[\s\S]*<li data-estado="hecho"><i>2<\/i>[\s\S]*<li data-estado="actual" aria-current="step"><i>3<\/i><span>Buscar antecedentes<\/span>/);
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
  assert.deepEqual([...html.matchAll(/<p class="iss-empty" data-marca="sin-candidatas">([^<]*)<\/p>/g)].map(([, texto]) => texto), ['No hay grupos abiertos.', 'No hay otras incidencias abiertas del mismo módulo sin grupo.', 'No hay incidencias cerradas del mismo módulo en la foto.']);
  assert.doesNotMatch(html, /problema-del-grupo/);
});

test('los botones de cada paso, en negro el de sin marcar y escondido el de con marca: el 1 con Ninguna y Vincular, el 2 con No hay recurrencia y Crear grupo, sin Atrás, y el 3 con Sin antecedentes y Vincular', () => {
  assert.equal(pieHtml(1, { parents: [PADRE], loose: [], history: [] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="button" class="lab-btn primary" data-ir-a-paso="2" data-sin-marcar data-marca="ninguna">Ninguna</button><button type="submit" class="lab-btn primary" data-con-marca data-marca="vincular" hidden>Vincular</button>');
  assert.equal(pieHtml(2, { parents: [], loose: [SUELTA], history: [] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="button" class="lab-btn primary" data-rec-sin data-sin-marcar data-marca="sin-recurrencia">No hay recurrencia</button><button type="submit" class="lab-btn primary" data-con-marca data-marca="crear-grupo" hidden>Crear grupo</button>');
  assert.equal(pieHtml(3, { parents: [], loose: [], history: [CERRADA] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-sin-marcar data-marca="sin-antecedentes">Sin antecedentes</button><button type="submit" class="lab-btn primary" data-con-marca data-marca="terminar" hidden>Vincular</button>');
  assert.doesNotMatch(pieHtml(1, VACIAS) + pieHtml(2, VACIAS) + pieHtml(3, VACIAS), /vincular|crear-grupo|terminar/);
});
