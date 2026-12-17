import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marcoHtml } from '../ayudantes-marco.js';
import { pasosHtml } from '../ayudantes-pasos.js';
import { cuerposHtml, pieHtml } from '../ayudantes-vista.js';
import { CANDIDATAS, CERRADA, LOGO, SUELTA } from './constantes.js';

test('el marco: en Añadir al grupo, su issue escapada, la serie con el paso 1 hecho, el logo mientras busca, lo pendiente, el aviso escondido y Cancelar arriba a la derecha', () => {
  const html = marcoHtml('INC"1', LOGO);
  assert.match(html, /^<form class="iss-act-form iss-grp" data-anadir-al-grupo data-paso="2" data-issue="INC&quot;1" novalidate>\s*<header><h3 data-marca="titulo-del-paso">Añadir al grupo<\/h3><span>INC&quot;1<\/span><div class="iss-grp-actions" data-marca="botones-del-paso"><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><\/div><\/header>\s*<ol class="iss-grp-steps" data-marca="pasos-de-anadir"><li data-estado="hecho"><i>1<\/i><span>Vincular a un grupo<\/span><\/li><li data-estado="actual" aria-current="step"><i>2<\/i><span>Añadir al grupo<\/span><\/li><li data-estado="cerrado"><i>3<\/i><span>Buscar antecedentes<\/span><\/li><\/ol>/);
  assert.match(html, /<div class="iss-grp-bodies" data-marca="cuerpo-de-anadir"><div class="iss-grp-wait" data-marca="buscando"><div class="lock-logo" data-marca="logo"><\/div><\/div><\/div>\s*<div class="iss-grp-busy" data-marca="cargando"><div class="lock-logo" data-marca="logo"><\/div><\/div>/);
  assert.match(html, /<p class="iss-act-note">Se guarda en SIA\. El estado en Remedy, la unión al escalado de Jira y las notas en Remedy quedan pendientes hasta conectarlos\.<\/p>\s*<p class="iss-act-err" data-marca="error-de-anadir" hidden><\/p>\s*<\/form>$/);
});

test('la serie tras seguir sin añadir: el 2 se puede volver a abrir', () => {
  assert.equal(pasosHtml(3, 3, false), '<ol class="iss-grp-steps" data-marca="pasos-de-anadir"><li data-estado="hecho"><i>1</i><span>Vincular a un grupo</span></li><li data-estado="abierto" data-ir-a-paso="2"><i>2</i><span>Añadir al grupo</span></li><li data-estado="actual" aria-current="step"><i>3</i><span>Buscar antecedentes</span></li></ol>');
});

test('los cuerpos: el 2 con las sueltas del grupo escapado para marcar, a la vista, y el 3 con los antecedentes, escondido', () => {
  const html = cuerposHtml(CANDIDATAS);
  assert.deepEqual([...html.matchAll(/<section class="iss-grp-body" data-cuerpo="(\d)"( hidden)?>/g)].map(([, paso, oculto]) => [paso, Boolean(oculto)]), [['2', false], ['3', true]]);
  assert.match(html, /para añadirlas al grupo de INC&lt;9&gt;: serán sus hijas, pasarán a quien tiene la padre y heredarán sus antecedentes\./);
  assert.match(html, /<input type="checkbox" name="child" value="INC3" data-candidata="INC3">[\s\S]*<span>RARO · RARA · Centro —<\/span>\s*<\/span>\s*<span class="iss-grp-text">Otra<\/span>\s*<span class="iss-grp-meta">0 hijas · Sin escalar · Sin coger en SIA<\/span>/);
  assert.match(html, /data-candidata="INC4">[\s\S]*Asignada · Baja · Centro 100[\s\S]*1 hija · Escalada en SGAEWMSAP-7 · La tiene Ana/);
  assert.match(html, /<input type="checkbox" name="antecedent" value="INC6" data-candidata="INC6">[\s\S]*Cerrada · Baja · Centro 100/);
});

test('sin sueltas ni antecedentes, lo dicen; sin grupo, el texto no nombra ninguno', () => {
  const html = cuerposHtml({ loose: [], history: [], group: null });
  assert.deepEqual([...html.matchAll(/<p class="iss-empty" data-marca="sin-candidatas">([^<]*)<\/p>/g)].map(([, texto]) => texto), ['No hay otras incidencias abiertas del mismo módulo sin grupo.', 'No hay incidencias cerradas del mismo módulo en la foto.']);
  assert.match(html, /al grupo de : serán/);
});

test('los botones, en negro el de sin marcar y escondido el de con marca: en el 2, Seguir sin añadir y Añadir al grupo (sin sueltas, sin él); en el 3, Sin antecedentes y Terminar (sin cerradas, sin él)', () => {
  assert.equal(pieHtml(2, { loose: [SUELTA], history: [] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="button" class="lab-btn primary" data-ir-a-paso="3" data-sin-marcar data-marca="seguir-sin-anadir">Seguir sin añadir</button><button type="button" class="lab-btn primary" data-anadir data-con-marca data-marca="anadir-al-grupo" hidden>Añadir al grupo</button>');
  assert.equal(pieHtml(2, { loose: [], history: [] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="button" class="lab-btn primary" data-ir-a-paso="3" data-sin-marcar data-marca="seguir-sin-anadir">Seguir sin añadir</button>');
  assert.equal(pieHtml(3, { loose: [], history: [CERRADA] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="button" class="lab-btn primary" data-terminar data-sin-marcar data-marca="sin-antecedentes">Sin antecedentes</button><button type="button" class="lab-btn primary" data-terminar data-con-marca data-marca="terminar" hidden>Terminar</button>');
  assert.equal(pieHtml(3, { loose: [], history: [] }), '<button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="button" class="lab-btn primary" data-terminar data-sin-marcar data-marca="sin-antecedentes">Sin antecedentes</button>');
});
