import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOTIVO } from '../../compartido/constantes.js';
import { panel } from './ayudantes-puras.js';
import { COGIDA, DETALLE } from './constantes.js';

test('el panel de una issue libre: su código, el enlace a Remedy, el título escapado, su línea, el error y el formulario de asignar con Priorizar, lo que dice el centro, la ficha y sus notas', () => {
  const html = panel(DETALLE);
  assert.deepEqual([
    html.includes('<span class="iss-code">INC1</span><a class="bl-side-link" href="https://remedy.test/INC1?v=&quot;1&quot;"'), html.includes('PDA &lt;sin&gt; red'), html.includes('<span class="iss-code">—</span>'),
    html.includes('<span class="iss-prio">Priorizada por negocio</span>'), html.includes('hace 2 h'), html.includes('data-marca="error-de-asignar"'), html.includes('<form data-marca="asignar">INC1</form>'),
    html.includes('data-prioritize disabled>Ya priorizada'), html.includes('Sin descripción.'), html.includes(`<dd>Pendiente · ${MOTIVO.THIRD_PARTY_VENDOR_ACTION_REQD}</dd>`), html.includes('<dt>Categoría</dt><dd>—</dd>'), html.includes('<time>HOY 09:10</time>'), html.includes('<dd>Alta</dd>'), html.includes('<dd>Nadie en Remedy</dd>'),
    html.includes('Notas de Remedy <span>2</span>'), html.includes('data-marca="nota-de-remedy"'), html.includes('ya-la-tiene'),
  ], [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, false]);
});

test('el panel de una issue que ya tiene alguien: lo dice, escapado y con la hora, sin acciones; sin enlace ni notas, sin cuenta', () => {
  const html = panel(COGIDA);
  assert.deepEqual([
    html.includes('Ya la tiene Ana &lt;L&gt; desde el 07/10'), html.includes('<div class="bl-acts"></div>'), html.includes('bl-side-link'), html.includes('Notas de Remedy</summary>'), html.includes('data-prioritize'),
  ], [true, true, false, true, false]);
});

test('sin priorizar, el botón dice Priorizar y está encendido; con datos de Remedy, los suyos', () => {
  const html = panel({ issue: { ...DETALLE.issue, prio: false, status: 'ASSIGNED', reason: '', category: 'SGA › PDA', assignee: 'Luis', notes: 'No <va>' }, claimedBy: null });
  assert.deepEqual([html.includes('data-prioritize >Priorizar'), html.includes('<dd>Asignada</dd>'), html.includes('<dd>SGA › PDA</dd>'), html.includes('<dd>Luis</dd>'), html.includes('No &lt;va&gt;')], [true, true, true, true, true]);
});

test('lo que no tiene nombre sale tal cual, y sin las notas en la foto no hay cuenta y lo dice', () => {
  const html = panel({ issue: { ...DETALLE.issue, status: 'Raro', reason: 'OTRO', priority: 'P9', worklog: undefined }, claimedBy: null });
  assert.deepEqual([html.includes('<dd>Raro · OTRO</dd>'), html.includes('<dd>P9</dd>'), html.includes('Notas de Remedy</summary>'), html.includes('no trae las notas de Remedy')], [true, true, true, true]);
});

test('la línea lleva la criticidad y el origen, la cabecera de lo que dice el centro su fecha, y la ficha la fecha de cuando se reportó y la de su último cambio', () => {
  const html = panel(DETALLE);
  assert.deepEqual([
    html.includes('<p class="iss-line"><span class="iss-sev HIGH">Alta</span>'), html.includes('<span class="iss-origin sisu">SISU</span>'),
    html.includes('Lo que dice el centro <span class="iss-low">· 07/10 10:00</span>'), html.includes('<dt>Reportada</dt><dd>07/10 10:00</dd>'), html.includes('<dt>Último cambio</dt><dd>07/10 11:00</dd>'),
  ], [true, true, true, true, true]);
});
