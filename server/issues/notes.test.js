import test from 'node:test';
import assert from 'node:assert/strict';
import { editProblem, canEdit, EDIT_WINDOW_MS, noteInput, withTeamNotes, remedyNote, tagProblem } from './notes.js';

const note = (o = {}) => ({ id: 1, author_id: 'u-ana', created_at: '2026-10-29T10:00:00+00:00', ...o });
const at = (iso) => new Date(iso);

test('la propia, dentro de las 24 h: se puede', () => {
  assert.equal(editProblem(note(), 'u-ana', at('2026-10-29T12:00:00Z')), null);
  assert.equal(canEdit(note(), 'u-ana', at('2026-10-30T09:59:59Z')), true);
});

test('la de otro, nunca; la propia, pasadas 24 h, tampoco; una que no existe, menos', () => {
  assert.match(editProblem(note(), 'u-luis', at('2026-10-29T12:00:00Z')), /tus propias notas/);
  assert.match(editProblem(note(), 'u-ana', at('2026-10-30T10:00:01Z')), /24 horas/);
  assert.equal(canEdit(note(), 'u-ana', new Date(at('2026-10-29T10:00:00Z').getTime() + EDIT_WINDOW_MS + 1)), false);
  assert.match(editProblem(null, 'u-ana'), /ya no existe/);
});

test('una nota nueva: con texto; interna y sin etiqueta si no se dice; la visibilidad y la etiqueta, de las que hay', () => {
  assert.deepEqual(noteInput({ body: '  Revisado.  ' }), { body: 'Revisado.', visibility: 'internal', tag: null });
  assert.deepEqual(noteInput({ body: 'Llamar mañana', visibility: 'private', tag: 'CALLKO' }), { body: 'Llamar mañana', visibility: 'private', tag: 'CALLKO' });
  assert.deepEqual(noteInput({ body: 'x', visibility: 'public', tag: '' }), { body: 'x', visibility: 'public', tag: null });
  assert.match(noteInput({ body: '   ' }).error, /Escribe la nota/);
  assert.match(noteInput({}).error, /Escribe la nota/);
  assert.match(noteInput({ body: 'x', visibility: 'secreta' }).error, /privada, interna o pública/);
  assert.match(noteInput({ body: 'x', tag: 'analisis' }).error, /etiqueta/);
});

test('withTeamNotes: las de SIA con etiqueta y no privadas, como notas de trabajo, por orden con las de Remedy', () => {
  const local = (iso) => { const d = new Date(iso); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const issue = { id: 'INC1', worklog: [{ at: '2026-10-28 09:00', who: 'ANA', text: '[SITUACION INICIAL] de Remedy' }] };
  const notes = [
    { author_name: 'Ana López', body: 'mirado', visibility: 'internal', tag: 'ANALISIS', created_at: '2026-10-28T12:00:00Z', edited_at: null },
    { author_name: 'Ana López', body: 'mía', visibility: 'private', tag: 'ANTECEDENTES', created_at: '2026-10-28T12:00:00Z', edited_at: null },
    { author_name: 'Ana López', body: 'suelta', visibility: 'internal', tag: null, created_at: '2026-10-28T12:00:00Z', edited_at: null },
    { author_name: 'Luis', body: 'corregido', visibility: 'public', tag: 'RECURRENCIA', created_at: '2026-10-27T08:00:00Z', edited_at: '2026-10-29T08:00:00Z' },
  ];
  assert.deepEqual(withTeamNotes(issue, notes).worklog, [
    { at: '2026-10-28 09:00', who: 'ANA', text: '[SITUACION INICIAL] de Remedy' },
    { at: local('2026-10-28T12:00:00Z'), who: 'Ana López', text: '[ANALISIS] mirado' },
    { at: local('2026-10-29T08:00:00Z'), who: 'Luis', text: '[RECURRENCIA] corregido' },
  ]);
  assert.equal(withTeamNotes(issue, []), issue, 'sin notas de SIA, la misma');
});

test('se pueden etiquetar desde SIA todas las notas que piden Resolver y Escalar, salvo las de recurrencia y antecedentes', () => {
  for (const tag of ['SITUACION INICIAL', 'MAJOR INCIDENT', 'ANALISIS', 'DIAGNOSTICO', 'SERVREST']) {
    assert.equal(noteInput({ body: 'x', tag }).tag, tag);
  }
});

test('remedyNote: la nota de trabajo de Remedy, con su etiqueta delante y su visibilidad; la privada no sale', () => {
  assert.deepEqual(remedyNote({ body: 'Mirado', visibility: 'internal', tag: 'ANALISIS' }), { 'Detailed Description': '[ANALISIS] Mirado', 'View Access': 'Internal' });
  assert.deepEqual(remedyNote({ body: 'Hola', visibility: 'public', tag: null }), { 'Detailed Description': 'Hola', 'View Access': 'Public' });
  assert.equal(remedyNote({ body: 'x', visibility: 'private', tag: 'ANALISIS' }), null);
});

test('tagProblem: incidente mayor y servicio restablecido, solo en una crítica; las demás etiquetas, en cualquiera', () => {
  for (const tag of ['MAJOR INCIDENT', 'SERVREST']) {
    assert.equal(tagProblem(tag, { priority: 'CRITICAL' }), null);
    assert.match(tagProblem(tag, { priority: 'HIGH' }), /solo de una incidencia crítica/);
  }
  assert.equal(tagProblem('ANALISIS', { priority: 'LOW' }), null);
  assert.equal(tagProblem(null, { priority: 'LOW' }), null);
  assert.equal(tagProblem('SERVREST', undefined), null, 'una que no está en la foto: no se sabe, no se frena');
});

test('las notas de recurrencia y antecedentes no se escriben a mano: ni con su etiqueta ni escrita delante', () => {
  for (const note of [{ body: 'Sin otras', tag: 'RECURRENCIA' }, { body: '[RECURRENCIA] Sin otras' }, { body: '  [ recurrencia ] x' }]) {
    assert.match(noteInput(note).error, /La nota de recurrencia la deja la pestaña Relaciones/, JSON.stringify(note));
  }
  for (const note of [{ body: 'Ninguno', tag: 'ANTECEDENTES' }, { body: '[ANTECEDENTES] Ninguno' }, { body: ' [antecedentes] x', tag: 'ANALISIS' }]) {
    assert.match(noteInput(note).error, /La nota de antecedentes la deja la pestaña Relaciones/, JSON.stringify(note));
  }
  assert.equal(noteInput({ body: 'Mirados los antecedentes' }).error, undefined, 'hablar de ellos, sí');
  assert.equal(noteInput({ body: 'Mirada la recurrencia en Remedy' }).error, undefined, 'hablar de ella, sí');
});

test('las notas de escalado y de resolución tampoco se escriben a mano: las deja SIA al vincular, al escalar o al resolver', () => {
  for (const note of [{ body: 'x', tag: 'ESCALADO' }, { body: 'x', tag: 'ACTUALIZAR ESCALADO' }, { body: 'x', tag: 'NUEVO ESCALADO' }, { body: '[Actualizar  escalado] x' }, { body: ' [nuevo escalado] y' }, { body: '[ESCALADO] z' }]) {
    assert.equal(noteInput(note).error, 'La nota de escalado la deja SIA al vincularla a un escalado (Actualizar escalado) o al crearlo en Escalar (Nuevo escalado).', JSON.stringify(note));
  }
  for (const note of [{ body: 'x', tag: 'RESOLUCION' }, { body: '[RESOLUCIÓN] Se libera' }, { body: '[resolucion] x' }]) {
    assert.equal(noteInput(note).error, 'La nota de resolución la deja Resolver, al resolverla.', JSON.stringify(note));
  }
  assert.equal(noteInput({ body: 'Pendiente de la resolución del escalado' }).error, undefined, 'hablar de ellas, sí');
  assert.equal(noteInput({ body: 'x', tag: 'INF' }).tag, 'INF');
});
