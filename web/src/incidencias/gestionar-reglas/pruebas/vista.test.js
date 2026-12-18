import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listaHtml, pantallaHtml, sinCargarHtml } from '../ayudantes-vista.js';
import { plano } from './ayudantes-vista.js';
import { BACKLOG_BASICO, BASICA, CATALOGO, DE_CODIGO, EDITANDO, ENTRANTES, NUEVA } from './constantes.js';

test('una regla del equipo: la lista con la elegida marcada y cuántos criterios lleva; su nombre para editarlo, su orden numerado, lo disponible y el pie sin cambios', () => {
  assert.equal(plano(pantallaHtml(EDITANDO)), '<div class="pr-layout"> <aside class="pr-list"><div class="pr-items"><button type="button" class="pr-item" data-marca="regla" data-rule="b1"><b>Regla básica</b><small>2 criterios · de serie</small></button><button type="button" class="pr-item on" data-marca="regla" data-rule="u1"><b>Urgencias &lt;b&gt;</b><small>1 criterio</small></button></div><button type="button" class="pr-new" data-new>+ Nueva regla</button></aside> <div class="pr-edit"><div class="pr-head"><input class="pr-name" data-name value="Urgencias &lt;b&gt;" placeholder="Nombre de la regla" aria-label="Nombre de la regla" spellcheck="false" autocomplete="off" /></div> <div class="pr-cols"> <section class="pr-col" data-col="chosen"><h4 class="pr-sec-h">Orden de la regla</h4><ol class="pr-chips" data-chosen><li class="pr-chip act" data-chip="age" draggable="true" role="button" tabindex="0"><span class="pr-chip-n">1</span><span class="pr-chip-l">Más antiguas &lt;primero&gt;</span></li></ol></section> <section class="pr-col" data-col="free"><h4 class="pr-sec-h">Criterios disponibles</h4><ul class="pr-chips" data-free><li class="pr-chip act" data-chip="recent" draggable="true" role="button" tabindex="0"><span class="pr-chip-l">Mes en curso</span></li><li class="pr-chip act" data-chip="prio" draggable="true" role="button" tabindex="0"><span class="pr-chip-l">Priorizadas</span></li></ul></section> </div> <div class="pr-save"> <button type="button" class="pr-del" data-delete>Borrar regla</button> <span class="pr-msg" data-marca="motivo"></span> <button type="button" class="lab-btn" data-discard disabled>Descartar</button> <button type="button" class="lab-btn primary" data-save disabled>Guardar cambios</button> </div></div> </div>');
});

test('una nueva: «Nueva regla, sin guardar» en la lista, el hueco para arrastrar, todo disponible, sin borrar y «Crear regla» encendido', () => {
  assert.equal(plano(pantallaHtml(NUEVA)), '<div class="pr-layout"> <aside class="pr-list"><div class="pr-items"><button type="button" class="pr-item" data-marca="regla" data-rule="b1"><b>Regla básica</b><small>2 criterios · de serie</small></button><button type="button" class="pr-item" data-marca="regla" data-rule="u1"><b>Urgencias &lt;b&gt;</b><small>1 criterio</small></button><button type="button" class="pr-item on" data-marca="regla" disabled><b>Nueva regla</b><small>sin guardar</small></button></div><button type="button" class="pr-new" data-new>+ Nueva regla</button></aside> <div class="pr-edit"><div class="pr-head"><input class="pr-name" data-name value=" " placeholder="Nombre de la regla" aria-label="Nombre de la regla" spellcheck="false" autocomplete="off" /></div> <div class="pr-cols"> <section class="pr-col" data-col="chosen"><h4 class="pr-sec-h">Orden de la regla</h4><ol class="pr-chips" data-chosen><li class="pr-chips-empty" data-marca="hueco-de-la-regla">Arrastra aquí los criterios</li></ol></section> <section class="pr-col" data-col="free"><h4 class="pr-sec-h">Criterios disponibles</h4><ul class="pr-chips" data-free><li class="pr-chip act" data-chip="recent" draggable="true" role="button" tabindex="0"><span class="pr-chip-l">Mes en curso</span></li><li class="pr-chip act" data-chip="prio" draggable="true" role="button" tabindex="0"><span class="pr-chip-l">Priorizadas</span></li><li class="pr-chip act" data-chip="age" draggable="true" role="button" tabindex="0"><span class="pr-chip-l">Más antiguas &lt;primero&gt;</span></li></ul></section> </div> <div class="pr-save"> <span class="pr-msg" data-marca="motivo"></span> <button type="button" class="lab-btn" data-discard disabled>Descartar</button> <button type="button" class="lab-btn primary" data-save>Crear regla</button> </div></div> </div>');
});

test('la nueva sale en la lista con su nombre, sin espacios alrededor y escapado', () => {
  assert.match(listaHtml({ ...NUEVA, borrador: { id: null, name: ' <i>Mía</i> ', criteria: [] } }), /<button type="button" class="pr-item on" data-marca="regla" disabled><b>&lt;i&gt;Mía&lt;\/i&gt;<\/b><small>sin guardar<\/small><\/button>$/);
});

test('con cambios, descartar y guardar se encienden; mientras guarda, «Guardando…» apagado; y el motivo de un fallo, escapado', () => {
  const conCambios = { ...EDITANDO, borrador: { ...EDITANDO.borrador, criteria: ['age', 'prio'] } };
  assert.match(plano(pantallaHtml(conCambios)), /<span class="pr-msg" data-marca="motivo"><\/span> <button type="button" class="lab-btn" data-discard>Descartar<\/button> <button type="button" class="lab-btn primary" data-save>Guardar cambios<\/button>/);
  assert.match(plano(pantallaHtml(conCambios)), /<span class="pr-chip-n">1<\/span><span class="pr-chip-l">Más antiguas &lt;primero&gt;<\/span><\/li><li class="pr-chip act" data-chip="prio" draggable="true" role="button" tabindex="0"><span class="pr-chip-n">2<\/span>/);
  assert.match(plano(pantallaHtml({ ...conCambios, ocupado: true })), /data-discard>Descartar<\/button> <button type="button" class="lab-btn primary" data-save disabled>Guardando…<\/button>/);
  assert.match(plano(pantallaHtml({ ...NUEVA, ocupado: true })), /data-save disabled>Guardando…<\/button>/);
  assert.match(pantallaHtml({ ...EDITANDO, error: 'No <vale>' }), /<span class="pr-msg" data-marca="motivo">No &lt;vale&gt;<\/span>/);
});

test('la de serie se edita pero no se borra', () => {
  assert.doesNotMatch(pantallaHtml({ ...EDITANDO, actual: BASICA, borrador: { id: 'b1', name: 'Regla básica', criteria: ['recent', 'prio'] } }), /data-delete/);
});

test('la básica de código se enseña con su nombre y su orden, sin editarla', () => {
  assert.equal(plano(pantallaHtml({ ...EDITANDO, reglas: [DE_CODIGO], actual: DE_CODIGO, borrador: { id: 'basic', name: 'Regla <básica>', criteria: ['recent', 'otro'] } })), '<div class="pr-layout"> <aside class="pr-list"><div class="pr-items"><button type="button" class="pr-item on" data-marca="regla" data-rule="basic"><b>Regla básica</b><small>1 criterio · de serie</small></button></div><button type="button" class="pr-new" data-new>+ Nueva regla</button></aside> <div class="pr-edit"><div class="pr-head"><h3 data-marca="regla-de-codigo">Regla &lt;básica&gt;</h3></div> <div class="pr-cols one"><section class="pr-col"><h4 class="pr-sec-h">Orden de la regla</h4><ol class="pr-chips" data-chosen><li class="pr-chip" data-chip="recent"><span class="pr-chip-n">1</span><span class="pr-chip-l">Mes en curso</span></li><li class="pr-chip" data-chip="otro"><span class="pr-chip-n">2</span><span class="pr-chip-l">otro</span></li></ol></section></div></div> </div>');
});

test('lo que viene de la base va escapado también en los atributos', () => {
  const html = pantallaHtml({ ...NUEVA, catalogo: [...CATALOGO, { id: 'x"y', label: 'X' }], reglas: [{ id: 'a"b', label: 'A', criteria: [], builtin: false }] });
  assert.match(html, /data-rule="a&quot;b"><b>A<\/b><small>0 criterios<\/small>/);
  assert.match(html, /data-chip="x&quot;y"/);
});

test('si no se pueden cargar, dice el motivo, escapado', () => {
  assert.equal(sinCargarHtml('sin <red>'), '<p class="pr-empty">No se pudieron cargar las reglas: sin &lt;red&gt;</p>');
});

test('una de reparto de serie sale en la lista como tal, sin contar criterios', () => {
  assert.match(listaHtml({ ...EDITANDO, reglas: [ENTRANTES] }), /data-rule="e1"><b>Incidencias &lt;entrantes&gt;<\/b><small>de reparto · de serie<\/small>/);
});

test('una de reparto de serie se enseña sin editarla: qué incidencias entran y su orden numerado, sin guardar ni borrar', () => {
  assert.equal(plano(pantallaHtml({ ...EDITANDO, reglas: [BACKLOG_BASICO], actual: BACKLOG_BASICO, borrador: { id: 'e3', name: 'Backlog básico', criteria: [] } })), '<div class="pr-layout"> <aside class="pr-list"><div class="pr-items"><button type="button" class="pr-item on" data-marca="regla" data-rule="e3"><b>Backlog básico</b><small>de reparto · de serie</small></button></div><button type="button" class="pr-new" data-new>+ Nueva regla</button></aside> <div class="pr-edit"><div class="pr-head"><h3 data-marca="regla-de-reparto">Backlog básico</h3></div> <div class="pr-cols one"><section class="pr-col"><h4 class="pr-sec-h">Qué incidencias entran</h4><p class="pr-entran" data-marca="entran-en-la-regla">Asignadas, sin responsable en Remedy y sin coger en SIA, fuera de SLA.</p><h4 class="pr-sec-h">Orden de la regla</h4><ol class="pr-chips" data-marca="orden-del-reparto"><li class="pr-chip"><span class="pr-chip-n">1</span><span class="pr-chip-l">Priorizadas por negocio</span></li><li class="pr-chip"><span class="pr-chip-n">2</span><span class="pr-chip-l">Criticidad, de mayor a menor</span></li><li class="pr-chip"><span class="pr-chip-n">3</span><span class="pr-chip-l">Más antiguas primero</span></li></ol></section></div></div> </div>');
});

for (const [kind, entran, orden] of [
  ['incoming', 'Asignadas, sin responsable en Remedy y sin coger en SIA, dentro de SLA: abiertas hace menos de 10 h las críticas, 36 h las altas y 85 h el resto.', 'Priorizadas por negocio|Más cerca de vencer su plazo'],
  ['backlog-age', 'Asignadas, sin responsable en Remedy y sin coger en SIA, fuera de SLA.', 'Priorizadas por negocio|Más antiguas primero'],
]) {
  test(`la de reparto ${kind}: qué entra y en qué orden, con su nombre escapado`, () => {
    const html = pantallaHtml({ ...EDITANDO, reglas: [{ ...ENTRANTES, kind }], actual: { ...ENTRANTES, kind }, borrador: { id: 'e1', name: 'Incidencias <entrantes>', criteria: [] } });
    assert.equal(html.match(/data-marca="entran-en-la-regla">([^<]*)</)[1], entran);
    assert.equal([...html.matchAll(/<span class="pr-chip-l">([^<]*)</g)].map(([, texto]) => texto).join('|'), orden);
    assert.match(html, /<h3 data-marca="regla-de-reparto">Incidencias &lt;entrantes&gt;<\/h3>/);
  });
}
