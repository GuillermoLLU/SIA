import { test } from 'node:test';
import assert from 'node:assert/strict';
import { confirmarHtml, detalleHtml, ventanaHtml } from '../ayudantes-vista.js';
import { ANTECEDENTES, CANDIDATA, DETALLE, ISSUE, PLAN_NUEVO, PLAN_UNIRSE, RECURRENCIA } from './constantes.js';

const ventana = (cambios) => ventanaHtml({ paso: 'recurrence', issue: ISSUE, busqueda: RECURRENCIA, elegidas: new Set(), ocupada: false, error: '', plan: null, ...cambios });

test('la ventana de la recurrencia: su paso, la lista con los filtros del método, las tarjetas y su pie', () => {
  const html = ventana({ elegidas: new Set(['INC1']) });
  assert.match(html, /<h3>Buscar recurrencia<\/h3><span class="rel-paso">Paso 1 de 2 · Recurrencia<\/span><span class="iss-code">INC5<\/span>/);
  assert.match(html, /<b>Incidencias abiertas que pueden ser del mismo problema<\/b><small> 3 · del centro BR · SGA<\/small>/);
  assert.match(html, /<small class="rel-del-metodo">Los del método<\/small>/);
  assert.match(html, /value="INC1" checked \/>\s*<span><b class="iss-code">INC1<\/b> · BR · PACKING<\/span>\s*<small>PDA &lt;rota&gt; · abierta el 01\/12 09:00<\/small>/);
  assert.match(html, /<div class="rel-tarjeta apagada" data-marca="candidata">[\s\S]*?value="INC2" disabled \/>[\s\S]*?<small>Alta · Hija de INC9 · Ya relacionada con esta<\/small>/);
  assert.match(html, /<b class="iss-code">INC3<\/b> · —<\/span>[\s\S]*?<small>RARA · Padre de 2<\/small>/);
  assert.match(html, /<small class="rel-elegidas">1 elegida: INC1<\/small>/);
  assert.match(html, /data-marca="relacionar">Relacionar<\/button>/);
  assert.doesNotMatch(html, /data-marca="los-del-grupo"|Periodo/);
});

test('sin ninguna: del mismo problema con los del método, o con estos filtros; otros filtros, volver a los del método', () => {
  assert.match(ventana({ busqueda: { ...RECURRENCIA, candidates: [] } }), /<p class="rel-ninguna">Ninguna otra abierta del mismo problema<\/p>/);
  const otros = ventana({ busqueda: { ...RECURRENCIA, candidates: [], filters: { center: '', module: 'PACKING', q: 'pda' } } });
  assert.match(otros, /Ninguna otra abierta con estos filtros/);
  assert.match(otros, /data-rel-reset data-marca="los-del-metodo">Volver a los del método<\/button>/);
  assert.match(otros, /name="rel:q" value="pda"/);
  assert.match(ventana({ issue: { ...ISSUE, sisu: true } }), / · SISU<\/small>/);
});

test('ocupada, con un error, o con el plan tapando la lista', () => {
  assert.match(ventana({ ocupada: true, elegidas: new Set(['INC1']) }), /data-marca="relacionar" disabled>Mirando sus relaciones…<\/button>/);
  assert.match(ventana({ error: 'No <va>' }), /data-marca="error-de-relaciones">No &lt;va&gt;<\/p>/);
  const conPlan = ventana({ plan: PLAN_NUEVO, ocupada: true, elegidas: new Set(['INC1']) });
  assert.match(conPlan, /class="iss-act-form rel-ventana detallando"/);
  assert.match(conPlan, /data-marca="relacionar" disabled>Relacionar<\/button>/);
  assert.match(conPlan, /data-marca="confirmacion">/);
});

test('los antecedentes: los de su grupo para registrarlos, el periodo y «Sin antecedentes»', () => {
  const html = ventana({ paso: 'background', busqueda: ANTECEDENTES });
  assert.match(html, /Paso 2 de 2 · Antecedentes/);
  assert.match(html, /Su grupo \(el de <b class="iss-code">INC9<\/b>\) ya tiene un antecedente: <b class="iss-code">INC9<\/b> \(cerrada el 02\/11 10:00\)\./);
  assert.match(html, /<small> 1 · del centro BR · los últimos 3 meses · SGA<\/small>/);
  assert.match(html, /resuelta el 20\/11 10:00/);
  assert.match(html, /data-pick-opt="30"[^>]*>El último mes</);
  assert.match(html, /data-marca="sin-nada"[^>]*>Sin antecedentes<\/button>/);
  const dos = ventana({ paso: 'background', busqueda: { ...ANTECEDENTES, group: { parent: 'INC9', found: [CANDIDATA, CANDIDATA] } } });
  assert.match(dos, /ya tiene 2 antecedentes:/);
  assert.doesNotMatch(ventana({ paso: 'background', busqueda: { ...ANTECEDENTES, group: { parent: null, found: [] } } }), /los-del-grupo/);
});

test('confirmar un grupo nuevo: elegir la padre, la de por defecto dicha, lo que irá a Remedy y la nota', () => {
  const html = confirmarHtml({ paso: 'recurrence', issue: ISSUE, plan: PLAN_NUEVO, ocupada: false, error: '' });
  assert.match(html, /<h3>Confirmar la recurrencia<\/h3>/);
  assert.match(html, /<h4>Grupo nuevo<\/h4>/);
  assert.match(html, /name="rel:parent" value="INC5" \/><span><b class="iss-code">INC5<\/b> · esta · BR<\/span>/);
  assert.match(html, /value="INC1" checked \/>[\s\S]*?<small>Alta · la de mayor prioridad y más antigua<\/small>/);
  assert.match(html, /<b class="iss-code">INC5<\/b> → hija de <b class="iss-code">INC1<\/b>/);
  assert.match(html, /<small>Nota \[RECURRENCIA\] en INC5<\/small>Recurrencia: grupo nuevo\./);
  assert.match(html, /<p class="iss-act-err" hidden><\/p>/);
  assert.match(html, /data-marca="confirmar">Confirmar y relacionar<\/button>/);
  const ocupada = confirmarHtml({ paso: 'background', issue: ISSUE, plan: PLAN_NUEVO, ocupada: true, error: 'Falla' });
  assert.match(ocupada, /data-rel-confirm-back disabled>/);
  assert.match(ocupada, /value="INC5" disabled \/>/);
  assert.match(ocupada, /<p class="iss-act-err">Falla<\/p>/);
  assert.match(ocupada, /disabled>Relacionando…<\/button>/);
  assert.match(ocupada, /Confirmar los antecedentes[\s\S]*Nota \[ANTECEDENTES\]/);
});

test('confirmar unirse a un grupo: cada una con su papel', () => {
  const html = confirmarHtml({ paso: 'recurrence', issue: ISSUE, plan: PLAN_UNIRSE, ocupada: false, error: '' });
  assert.match(html, /<h4>Unirse al grupo de INC9<\/h4>/);
  assert.match(html, /<div class="rel-tarjeta rel-seUne" data-marca="miembro"><span class="rel-papel">Se une como hija<\/span>/);
  assert.match(html, /<div class="rel-tarjeta rel-padre" data-marca="miembro"><span class="rel-papel">Padre<\/span>/);
  assert.match(html, /<div class="rel-tarjeta rel-dentro" data-marca="miembro"><span class="rel-papel">Ya es del grupo<\/span>[\s\S]*?<small>—<\/small>/);
  assert.doesNotMatch(html, /la de mayor prioridad/);
  assert.match(confirmarHtml({ paso: 'recurrence', issue: ISSUE, plan: { ...PLAN_UNIRSE, members: [{ ...CANDIDATA, centerName: '', center: '' }] }, ocupada: false, error: '' }), /INC1<\/b> · —<\/span>/);
});

test('el detalle: sus datos, lo que dice el centro, cómo se resolvió, su categoría, su recurrencia y sus tres últimas notas', () => {
  const html = detalleHtml(DETALLE, { centerName: 'BR', module: 'PACKING' });
  assert.match(html, /<h3>PDA &lt;rota&gt;<\/h3>/);
  assert.match(html, /<dt>Estado<\/dt><dd>Resuelta<\/dd>[\s\S]*<dd>Alta<\/dd>[\s\S]*<dd>BR<\/dd>[\s\S]*<dd>PACKING<\/dd>[\s\S]*<dd>Nadie en Remedy<\/dd>[\s\S]*<dt>Resuelta<\/dt><dd>02\/12 10:00<\/dd>/);
  assert.match(html, /<p>Sin descripción\.<\/p>/);
  assert.match(html, /Cómo se resolvió<\/h4><p>Reiniciada<\/p>/);
  assert.match(html, /Categoría operacional<\/h4><p>BUG DEL SISTEMA<\/p>/);
  assert.match(html, /Es recurrencia de <b class="iss-code">INC9<\/b>\./);
  assert.deepEqual(html.match(/<small>[^<]*<\/small>(Cuarta|Tercera|Segunda|Primera)/g).map((n) => n.split('</small>')[1]), ['Cuarta', 'Tercera', 'Segunda']);
  const abierta = detalleHtml({ ...DETALLE, status: 'RARO', priority: 'RARA', assignee: 'Ana', notes: 'No va', resolution: '', categorization: undefined, parent: '', children: ['INC2'], worklog: [] }, {});
  assert.match(abierta, /<dd>RARO<\/dd>[\s\S]*<dd>RARA<\/dd>[\s\S]*<dd>100297<\/dd>[\s\S]*<dd>—<\/dd>[\s\S]*<dd>Ana<\/dd>[\s\S]*<dt>Abierta<\/dt><dd>01\/12 09:00<\/dd>/);
  assert.match(abierta, /<p>No va<\/p>/);
  assert.doesNotMatch(abierta, /Cómo se resolvió/);
  assert.match(abierta, /Categoría operacional<\/h4><p>—<\/p>/);
  assert.match(abierta, /Es la padre de <b class="iss-code">INC2<\/b>\./);
  assert.match(abierta, /<p class="rel-ninguna">Sin notas\.<\/p>/);
  assert.match(detalleHtml({ ...DETALLE, center: '', parent: '', children: undefined }, {}), /<dd>—<\/dd>[\s\S]*Sin relacionar en Remedy\./);
});

test('«Sin recurrencia» solo en una aún sin relacionar: siendo hija o padre en Remedy, no sale', () => {
  assert.match(ventana(), /data-marca="sin-nada" title="Sin recurrencia: no hay otras\.">Sin recurrencia<\/button>/);
  for (const familia of [{ parent: 'INC9' }, { children: ['INC7'] }]) {
    assert.doesNotMatch(ventana({ busqueda: { ...RECURRENCIA, ...familia } }), /data-marca="sin-nada"/, JSON.stringify(familia));
  }
});
