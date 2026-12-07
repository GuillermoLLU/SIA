import test from 'node:test';
import assert from 'node:assert/strict';
import { recurrenceHtml, nextStep, recurrenceModalHtml, recurrenceDetailHtml, recurrenceConfirmHtml, groupGraphHtml, openMates, filtersText, SEARCH_FIELDS } from './recurrence.js';

const cand = (id, o = {}) => ({ id, center: '100', centerName: 'BR-SAO PAULO', module: 'EPAC', text: `Texto <${id}>`, priority: 'HIGH', status: 'ASSIGNED',
  reported: '2026-10-01 09:00', parent: null, children: [], root: id, inFamily: false, ...o });
const OPTIONS = { center: [{ code: '100', name: 'BR-SAO PAULO' }, { code: '200', name: 'PL-STRYKOW' }], module: ['EPAC', 'ORDERS'] };
const METHOD = { center: '100', module: '' };
const R = { filters: METHOD, method: METHOD, options: OPTIONS, centerName: 'BR-SAO PAULO', parent: null, children: [],
  candidates: [cand('INC2'), cand('INC3', { parent: 'INC2', root: 'INC2' }), cand('INC4', { inFamily: true })], note: 'Sin recurrencia: no hay otras.', editable: true,
  steps: { recurrence: false, background: false }, background: { found: [], note: null, periods: [7, 30, 90] } };
const ISSUE = { id: 'INC1', sisu: false };
const has = (html, text) => assert.ok(html.includes(text), `falta: ${text}`);
// el selector de un campo: desde su campo oculto hasta el final de su lista
const pickerOf = (html, name) => { const at = html.indexOf(`name="${name}"`); return html.slice(at, html.indexOf('</ul>', at)); };

test('filtersText: el centro por su nombre y el módulo; sin filtros, todos los centros', () => {
  assert.equal(filtersText(METHOD, OPTIONS), 'del centro BR-SAO PAULO');
  assert.equal(filtersText({ center: '200', module: 'EPAC' }, OPTIONS), 'del centro PL-STRYKOW · módulo EPAC');
  assert.equal(filtersText({ center: '', module: 'EPAC' }, OPTIONS), 'de todos los centros · módulo EPAC');
  assert.equal(filtersText({ center: '999', module: '' }, OPTIONS), 'del centro 999', 'sin nombre, el código');
});

test('la pestaña: solo informa, con un único «Buscar relaciones» que empieza por la recurrencia', () => {
  const html = recurrenceHtml({ recurrence: R });
  has(html, '<p class="iss-recur-state">Sin relacionar en Remedy.</p>');
  has(html, 'Sin anotar. Abiertas del centro BR-SAO PAULO · SGA, los filtros del método: <b>2</b> sin relacionar con esta.');
  has(html, '<h4 class="iss-sub">Antecedentes</h4>\n    <p class="iss-low">Después de la recurrencia.</p>');
  has(html, 'data-rel-open data-step="recurrence">Buscar relaciones</button>\n      <small>Primero la recurrencia y, después, los antecedentes.</small>');
  assert.doesNotMatch(html, /data-recur-open|data-recur-none|data-bg-open|data-bg-none|data-bg-register/, 'ni un botón más');
  assert.equal(openMates(R), 2, 'sin las de su familia');
});

test('la pestaña: con la recurrencia hecha, «Buscar relaciones» va a los antecedentes; con las dos, vuelve a empezar', () => {
  const rec = recurrenceHtml({ recurrence: { ...R, parent: 'INC9', steps: { recurrence: true, background: false } } });
  has(rec, 'Es recurrencia de <b>INC9</b>.');
  has(rec, '<p class="iss-recur-state">Anotada.');
  has(rec, 'Sin anotar: su grupo no tiene resueltas ni cerradas.');
  has(rec, 'data-rel-open data-step="background">Buscar relaciones</button>\n      <small>Los antecedentes, que faltan.</small>');
  const both = recurrenceHtml({ recurrence: { ...R, steps: { recurrence: true, background: true }, background: { found: [], note: 'Sin antecedentes: <ninguno>', periods: [7, 30, 90] } } });
  has(both, '<p class="iss-recur-state">Anotados: «Sin antecedentes: &lt;ninguno&gt;»</p>');
  has(both, 'data-rel-open data-step="recurrence">Buscar relaciones</button>\n      <small>Las dos anotadas: vuelve a buscar si hace falta.</small>');
  assert.deepEqual([nextStep({ recurrence: false, background: false }), nextStep({ recurrence: true, background: false }), nextStep({ recurrence: true, background: true })], ['recurrence', 'background', 'recurrence']);
});

test('la pestaña: los antecedentes de su grupo, sin anotar aún; de otra persona, sin botón', () => {
  const found = [{ id: 'INC8', status: 'RESOLVED', resolved: '2026-10-03 10:00', text: 'Lo mismo <ya>' }];
  const html = recurrenceHtml({ recurrence: { ...R, steps: { recurrence: true, background: false }, background: { found, note: null, periods: [7, 30, 90] } } });
  has(html, 'Su grupo tiene 1 resuelta o cerrada: son sus antecedentes, sin anotar aún.');
  has(html, '<li><b class="iss-mono">INC8</b> · Resuelta el ');
  has(html, 'Lo mismo &lt;ya&gt;</li>');
  has(recurrenceHtml({ recurrence: { ...R, children: ['INC7', 'INC8'] } }), 'Es la padre de <b>INC7</b>, <b>INC8</b>.');
  const other = recurrenceHtml({ recurrence: { ...R, editable: false } });
  assert.doesNotMatch(other, /data-rel-open/);
  has(other, 'Solo se relaciona en una incidencia de tu mesa.');
});

test('la ventana: el formato de la de Escalar, con su título y el número de la incidencia', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: R });
  has(html, '<form class="iss-act-form rv iss-esc rc" data-recur-form data-mode="recurrence" novalidate>');
  has(html, '<header class="rv-head"><h3>Buscar recurrencia</h3><span class="rc-step">Paso 1 de 2 · Recurrencia</span><span class="rv-id">INC1</span></header>');
  has(html, 'data-recur-none title="Sin recurrencia: no hay otras.">Sin recurrencia</button>');
  assert.doesNotMatch(recurrenceModalHtml({ issue: ISSUE, search: { ...R, parent: 'INC9' } }), /data-recur-none/, 'ya relacionada, sin «Sin recurrencia»');
  has(html, '<div class="rv-cap"><b>Incidencias abiertas que pueden ser del mismo problema</b><small class="iss-esc-from">3 · del centro BR-SAO PAULO · SGA</small>');
  has(html, 'data-act-cancel>Cancelar</button>');
  assert.match(html, /type="submit" class="lab-btn primary rv-next" disabled>Relacionar</);
  has(html, 'Marca las que son del mismo problema');
});

test('la ventana: un filtro de centro (con su nombre) y otro de módulo, con «Todos», y los del método por defecto', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: R });
  const center = pickerOf(html, SEARCH_FIELDS.center);
  assert.match(center, /value="100">[\s\S]*data-pick-opt="" aria-selected="false">Todos los centros[\s\S]*data-pick-opt="100" aria-selected="true" title="100">BR-SAO PAULO[\s\S]*data-pick-opt="200"[^>]*>PL-STRYKOW/);
  assert.match(pickerOf(html, SEARCH_FIELDS.module), /value="">[\s\S]*data-pick-opt="" aria-selected="true">Todos los módulos[\s\S]*data-pick-opt="EPAC"[\s\S]*data-pick-opt="ORDERS"/);
  has(html, '<small class="rc-default">Los del método</small>');
  const changed = recurrenceModalHtml({ issue: ISSUE, search: { ...R, filters: { center: '', module: 'ORDERS' }, candidates: [] } });
  has(changed, 'data-recur-reset>Volver a los del método</button>');
  has(changed, '0 · de todos los centros · módulo ORDERS · SGA');
  has(changed, 'Ninguna otra abierta con estos filtros');
});

test('la ventana: las tarjetas, con el centro por su nombre, el módulo, la criticidad y la familia; la de su familia, apagada', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: R, picked: new Set(['INC2', 'INC77']) });
  has(html, `<input type="checkbox" class="iss-sr" name="${SEARCH_FIELDS.pick}" value="INC2" checked />`);
  has(html, '<span><b class="iss-mono">INC2</b> · BR-SAO PAULO · EPAC</span>');
  has(html, '<small>Texto &lt;INC2&gt; · abierta el ');
  has(html, '<small>Alta · Hija de INC2</small>');
  has(html, '<label class="iss-esc-card rc-card off">');
  has(html, 'value="INC4" disabled />');
  has(html, 'Alta · Ya relacionada con esta');
  has(html, '2 elegidas: INC2, INC77</small>');
  assert.match(html, /type="submit" class="lab-btn primary rv-next">Relacionar</);
  const busy = recurrenceModalHtml({ issue: ISSUE, search: R, picked: new Set(['INC2']), busy: true, error: 'Remedy: <no>' });
  assert.match(busy, /disabled>Mirando sus relaciones…</);
  has(busy, '<p class="iss-act-err">Remedy: &lt;no&gt;</p>');
});

test('palabras clave: su campo, con lo buscado; cuentan para los filtros y para «Volver a los del método»', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: { ...R, filters: { ...METHOD, q: 'impresora <x>' } } });
  has(html, `<label class="iss-field rc-q"><span>Palabra clave</span><input type="search" name="${SEARCH_FIELDS.q}" value="impresora &lt;x&gt;"`);
  has(html, '3 · del centro BR-SAO PAULO · «impresora &lt;x&gt;» · SGA');
  has(html, 'data-recur-reset>Volver a los del método</button>');
  assert.equal(filtersText({ center: '', module: 'EPAC', q: 'no imprime' }, OPTIONS), 'de todos los centros · módulo EPAC · «no imprime»');
  has(recurrenceModalHtml({ issue: ISSUE, search: R }), `name="${SEARCH_FIELDS.q}" value=""`);
});

test('cada tarjeta, su «Ver detalle»; la ventana, el sitio del detalle, escondido', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: R });
  has(html, '<small>Alta</small><button type="button" class="rv-link" data-recur-detail="INC2">Ver detalle</button>');
  has(html, '<section class="iss-esc-detail" data-recur-detail-box hidden></section>');
});

test('el detalle: como el de Escalar, con volver al listado, sus datos, lo que dice el centro, su recurrencia y sus últimas notas', () => {
  const issue = { id: 'INC2', text: 'No imprime <etiquetas>', status: 'IN_PROGRESS', priority: 'CRITICAL', center: '100', assignee: '', reported: '2026-10-01 09:00',
    notes: 'La impresora <3> no responde', categorization: { operational: 'BUG DEL SISTEMA' }, parent: 'INC1', children: [],
    worklog: [{ at: '2026-10-01 10:00', who: 'ana', text: 'uno' }, { at: '2026-10-01 11:00', who: 'ana', text: 'dos' }, { at: '2026-10-01 12:00', who: 'luis', text: 'tres' }, { at: '2026-10-01 13:00', who: 'luis', text: 'cuatro <b>' }] };
  const html = recurrenceDetailHtml(issue, { centerName: 'BR-SAO PAULO', module: 'EPAC' });
  has(html, 'data-recur-detail-back>');
  has(html, 'Volver al listado</button>\n      <h3>No imprime &lt;etiquetas&gt;</h3>\n      <b class="iss-mono">INC2</b>');
  has(html, '<dt>Estado</dt><dd><span class="iss-esc-state">En curso</span></dd>');
  has(html, '<dt>Criticidad</dt><dd>Crítica</dd>');
  has(html, '<dt>Centro</dt><dd>BR-SAO PAULO</dd>');
  has(html, '<dt>Módulo</dt><dd>EPAC</dd>');
  has(html, '<dt>Responsable</dt><dd>Nadie en Remedy</dd>');
  has(html, '<p>La impresora &lt;3&gt; no responde</p>');
  has(html, '<p>BUG DEL SISTEMA</p>');
  has(html, 'Es recurrencia de <b class="iss-mono">INC1</b>.');
  assert.ok(html.indexOf('cuatro &lt;b&gt;') < html.indexOf('tres') && !html.includes('>uno<'), 'las 3 últimas, la más reciente primero');
  has(recurrenceDetailHtml({ id: 'INC3', worklog: [] }), '<p class="iss-esc-none-text">Sin notas.</p>');
});

const member = (id, o = {}) => ({ id, center: '100', centerName: 'BR-SAO PAULO', text: `Texto ${id}`, priority: 'HIGH', reported: '2026-10-01 09:00', ...o });

test('confirmar un grupo nuevo: la padre por defecto elegida, las demás para elegir otra, lo que irá a Remedy y su nota', () => {
  const plan = { kind: 'new', parent: 'INC2', defaultParent: 'INC2', links: [['INC1', 'INC2'], ['INC3', 'INC2']], note: 'Recurrencia: grupo nuevo de 3 incidencias. La padre es INC2; sus hijas, INC1, INC3.',
    members: [member('INC1'), member('INC2', { priority: 'CRITICAL' }), member('INC3', { priority: 'LOW' })] };
  const html = recurrenceConfirmHtml({ issue: ISSUE, plan });
  has(html, '<h3>Confirmar la recurrencia</h3>');
  has(html, '<h4>Grupo nuevo</h4>');
  has(html, `<input type="radio" class="iss-sr" name="${SEARCH_FIELDS.parent}" value="INC2" checked />`);
  has(html, `name="${SEARCH_FIELDS.parent}" value="INC1" />`);
  has(html, '<b class="iss-mono">INC1</b> · esta · BR-SAO PAULO');
  has(html, 'Crítica · la de mayor prioridad y más antigua');
  has(html, '<b class="iss-mono">INC1</b> → hija de <b class="iss-mono">INC2</b><br><b class="iss-mono">INC3</b> → hija de <b class="iss-mono">INC2</b>');
  has(html, '<small>Nota [RECURRENCIA] en INC1</small>Recurrencia: grupo nuevo de 3 incidencias.');
  has(html, 'data-recur-confirm>Confirmar y relacionar</button>');
  has(html, 'data-recur-confirm-back>');
});

test('confirmar unirse a un grupo: su padre, las que se unen y las que ya son de él, sin elegir', () => {
  const plan = { kind: 'join', parent: 'INC9', defaultParent: 'INC9', links: [['INC1', 'INC9']], note: 'Recurrencia: se une al grupo de INC9.',
    members: [member('INC1'), member('INC2', { parent: 'INC9' })] };
  const html = recurrenceConfirmHtml({ issue: ISSUE, plan });
  has(html, '<h4>Unirse al grupo de INC9</h4>');
  has(html, 'Alguna ya es del grupo de <b class="iss-mono">INC9</b> en Remedy');
  has(html, '<div class="iss-esc-card rc-card rc-joins"><span class="rc-role">Se une como hija</span>');
  has(html, '<div class="iss-esc-card rc-card rc-in"><span class="rc-role">Ya es del grupo</span>');
  assert.doesNotMatch(html, /type="radio"/);
  const busy = recurrenceConfirmHtml({ issue: ISSUE, plan, busy: true, error: 'Remedy: <no>' });
  has(busy, 'data-recur-confirm disabled>Relacionando…</button>');
  has(busy, '<p class="iss-act-err">Remedy: &lt;no&gt;</p>');
});

test('la ventana con un plan: lo tapa todo, como el detalle; sin plan, «Relacionar» primero mira las relaciones', () => {
  const plan = { kind: 'join', parent: 'INC9', defaultParent: 'INC9', links: [['INC1', 'INC9']], note: 'x', members: [member('INC1')] };
  const html = recurrenceModalHtml({ issue: ISSUE, search: R, picked: new Set(['INC2']), plan });
  has(html, '<form class="iss-act-form rv iss-esc rc detailing" data-recur-form data-mode="recurrence" novalidate>');
  has(html, '<section class="iss-esc-detail rc-confirm" data-recur-confirm-box>');
  assert.match(recurrenceModalHtml({ issue: ISSUE, search: R, picked: new Set(['INC2']), busy: true }), /disabled>Mirando sus relaciones…</);
});

test('el grafo del grupo: la padre arriba, las hijas debajo, la de ahora resaltada y la que no está en la foto, solo su número', () => {
  const node = (id, o = {}) => ({ id, center: '100', centerName: 'BR-SAO PAULO', module: 'EPAC', text: `Texto <${id}>`, priority: 'HIGH', status: 'IN_PROGRESS', ...o });
  const group = { parent: node('INC1', { priority: 'CRITICAL' }), children: [node('INC2'), { id: 'INC8', missing: true }] };
  const html = groupGraphHtml(group, 'INC2');
  has(html, '<div class="rc-tree" role="group" aria-label="Grupo de recurrencia de INC1">');
  has(html, '<div class="rc-tree-root"><button type="button" class="rc-node" data-id="INC1"');
  has(html, '<span class="rc-node-role">Padre</span>');
  has(html, '<b class="k-sev CRITICAL">Crítica</b>');
  has(html, '<li><button type="button" class="rc-node me" data-id="INC2"');
  has(html, '<span class="rc-node-role">Hija · esta</span>');
  has(html, '<small>BR-SAO PAULO · EPAC · En curso</small>');
  has(html, '<span class="rc-node-text">Texto &lt;INC2&gt;</span>');
  has(html, '<li><span class="rc-node missing"><span class="rc-node-role">Hija</span><b class="iss-mono">INC8</b><small>Fuera de la foto</small></span></li>');
  has(recurrenceHtml({ recurrence: { ...R, parent: 'INC1', group }, me: 'INC2' }), 'class="rc-tree"');
  assert.doesNotMatch(recurrenceHtml({ recurrence: { ...R, group: null } }), /rc-tree/, 'sin grupo, sin grafo');
});

const TAB = (o = {}) => ({ ...R, ...o });

test('la ventana de antecedentes: su título, el periodo, cuándo se resolvió cada una y «Sin antecedentes»', () => {
  const bg = { ...R, days: 30, periods: [7, 30, 90], candidates: [cand('INC20', { status: 'CLOSED', resolved: '2026-09-20 10:00' })] };
  const html = recurrenceModalHtml({ mode: 'background', issue: ISSUE, search: bg });
  has(html, 'data-recur-form data-mode="background" novalidate>');
  has(html, '<h3>Buscar antecedentes</h3><span class="rc-step">Paso 2 de 2 · Antecedentes</span>');
  assert.doesNotMatch(html, /rc-group|data-bg-register/, 'sin antecedentes en su grupo, nada que registrar');
  const withGroup = recurrenceModalHtml({ mode: 'background', issue: ISSUE, search: { ...bg, group: { parent: 'INC1', found: [cand('INC8', { status: 'RESOLVED', resolved: '2026-10-03 10:00' })] } } });
  has(withGroup, 'Su grupo (el de <b class="iss-mono">INC1</b>) ya tiene un antecedente: <b class="iss-mono">INC8</b> (resuelta el ');
  has(withGroup, 'data-bg-register>Registrar los del grupo</button>');
  has(html, '<b>Incidencias resueltas o cerradas que pueden ser del mismo problema</b><small class="iss-esc-from">1 · del centro BR-SAO PAULO · el último mes · SGA</small>');
  assert.match(pickerOf(html, SEARCH_FIELDS.days), /value="30">[\s\S]*data-pick-opt="7"[^>]*>La última semana[\s\S]*data-pick-opt="30" aria-selected="true">El último mes[\s\S]*data-pick-opt="90"[^>]*>Los últimos 3 meses/);
  has(html, '<small>Texto &lt;INC20&gt; · cerrada el ');
  has(html, 'data-bg-none title="Deja la nota [ANTECEDENTES] de que no los hay en este periodo">Sin antecedentes</button>');
  assert.doesNotMatch(recurrenceModalHtml({ issue: ISSUE, search: R }), /recur:days|data-bg-none/, 'en la de recurrencia, sin periodo');
  const plan = { kind: 'new', parent: 'INC20', defaultParent: 'INC20', links: [['INC1', 'INC20']], note: 'Antecedentes: INC20.', members: [cand('INC1'), cand('INC20', { status: 'CLOSED', resolved: '2026-09-20 10:00' })] };
  const confirm = recurrenceConfirmHtml({ mode: 'background', issue: ISSUE, plan });
  has(confirm, '<h3>Confirmar los antecedentes</h3>');
  has(confirm, '<small>Nota [ANTECEDENTES] en INC1</small>Antecedentes: INC20.');
  has(confirm, 'Texto &lt;INC20&gt; · cerrada el ');
});
