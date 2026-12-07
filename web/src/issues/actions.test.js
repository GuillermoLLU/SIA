import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, actionForm, readAction, isComplete, actionsFor, chaseNote, chaseTarget, contactNote, jiraIntro, CENTRE_ACTIONS } from './actions.js';

test('las acciones (las notas van en Seguimiento; la llamada, también como nota)', () => {
  assert.deepEqual(Object.keys(ACTIONS), ['resolve', 'escalate', 'call', 'contact', 'reassign', 'warroom', 'split', 'transfer', 'diagnose', 'reopen', 'chase']);
});

test('actionsFor: con el Jira de su escalado resuelto, establecer el diagnóstico o reabrirlo (si es mía), en lugar de reclamar', () => {
  const done = { status: 'PENDING', jira: { key: 'ERA-4178', state: 'resolved' } };
  assert.deepEqual(actionsFor(done, true), ['diagnose', 'reopen', 'transfer']);
  assert.deepEqual(actionsFor(done, false), ['reassign'], 'de otra persona: reasignarla');
  assert.deepEqual(actionsFor({ ...done, jira: { key: 'ERA-4178', state: 'open' } }, true), ['chase', 'transfer'], 'aún abierto: reclamar');
  assert.deepEqual(actionsFor({ ...done, jira: { key: 'ERA-4178', state: 'discarded' } }, true), ['chase', 'transfer']);
});

test('diagnosticar y reabrir: sus ventanas, con lo que dice su Jira y, al diagnosticar, el diagnóstico propuesto', () => {
  const j = { key: 'ERA-4178', url: 'https://jira/browse/ERA-4178', diagnosis: 'Según el escalado ERA-4178 (Resolved), Luis: era el <filtro>', jira: { key: 'ERA-4178', status: 'Resolved', resolved: '2026-12-07 18:17:39', summary: 'Error en <ERA>', comments: [{ by: 'Luis', text: 'era el <filtro>' }] } };
  const html = actionForm('diagnose', 'INC1', { values: { text: j.diagnosis }, intro: jiraIntro(j) });
  assert.ok(html.includes('<h3>Establecer diagnóstico</h3>'));
  assert.ok(html.includes('<b class="iss-mono">ERA-4178</b> · Resolved · resuelto el 07/12 18:17'));
  assert.ok(html.includes('Error en &lt;ERA&gt;'));
  assert.ok(html.includes('>Según el escalado ERA-4178 (Resolved), Luis: era el &lt;filtro&gt;</textarea>'), 'propuesto, para retocarlo');
  assert.ok(html.includes('<button type="submit" class="lab-btn primary">Guardar diagnóstico</button>'));
  const reopen = actionForm('reopen', 'INC1', { intro: jiraIntro(j) });
  assert.ok(reopen.includes('<h3>Reabrir escalado</h3>') && reopen.includes('class="lab-btn primary" disabled>Reabrir</button>'), 'el motivo, obligatorio');
  assert.ok(jiraIntro({ jiraError: 'No se llega a Jira' }).includes('No se llega a Jira'));
  // el comentario de cierre (el último del Jira) y, desplegable, el detalle
  const intro = jiraIntro({ ...j, jira: { ...j.jira, description: 'Falla <ERA>', comments: [{ by: 'Equipo', at: '2026-12-07 18:17:34', text: 'Resuelto por el aire' }, { by: 'Soporte', at: '2026-12-07 18:16:19', text: 'Reclamación' }], total: 9 } });
  assert.ok(intro.includes('<small>Comentario de cierre · Equipo · 07/12 18:17</small>Resuelto por el aire'));
  assert.ok(intro.includes('<summary>Ver el detalle del Jira</summary>') && intro.includes('Falla &lt;ERA&gt;') && intro.includes('Los 2 últimos de 9 comentarios'));
});

test('actionsFor: pendiente de un tercero, reclamarle; dividir, traspasar y devolver, solo si es mía en SIA', () => {
  assert.deepEqual(actionsFor({ status: 'PENDING' }, true), ['chase', 'transfer']);
  assert.deepEqual(actionsFor({ status: 'PENDING' }, false), ['chase', 'reassign'], 'de otra persona: no se traspasa, se reasigna (también a mí)');
  assert.deepEqual(actionsFor({ status: 'IN_PROGRESS', priority: 'HIGH' }, true), ['resolve', 'escalate', 'call', 'contact', 'split', 'transfer', 'release']);
  assert.deepEqual(actionsFor({ status: 'ASSIGNED', priority: 'HIGH' }, false), ['resolve', 'escalate', 'call', 'contact'], 'hablar con el centro, aunque no sea mía');
  assert.deepEqual(actionsFor({ status: 'IN_PROGRESS', priority: 'CRITICAL' }, true), ['resolve', 'escalate', 'call', 'contact', 'warroom', 'split', 'transfer', 'release'], 'una crítica: también abrir un WAR-ROOM');
  assert.deepEqual(actionsFor({ status: 'ASSIGNED', priority: 'CRITICAL' }, false), ['resolve', 'escalate', 'call', 'contact', 'warroom'], 'aunque no sea mía');
  for (const priority of ['HIGH', 'MEDIUM', 'LOW', '']) assert.ok(!actionsFor({ status: 'IN_PROGRESS', priority }, true).includes('warroom'), `${priority || 'sin criticidad'}: nunca WAR-ROOM`);
  assert.deepEqual(actionsFor({ status: 'PENDING', priority: 'CRITICAL' }, true), ['chase', 'transfer'], 'pendiente de un tercero, tampoco (ni dividirla)');
  assert.deepEqual(CENTRE_ACTIONS, ['call', 'contact']);
});

test('reclamar respuesta: la nota dice a quién se reclama; si el motivo no lo dice, «al tercero»', () => {
  assert.equal(chaseNote({ reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' }, '¿Hay novedades?'), 'Reclamado a Proveedor: ¿Hay novedades?');
  assert.equal(chaseNote({ reason: 'ESCALATED_ACCORDING_TO_PROCEDURE' }, '¿Algo?'), 'Reclamado al tercero: ¿Algo?');
  assert.equal(chaseTarget({ reason: '' }), 'al tercero');
});

test('reclamar al tercero: el mensaje es obligatorio', () => {
  assert.deepEqual(readAction('chase', { message: '  ' }), { missing: 'Qué le reclamas' });
  assert.deepEqual(readAction('chase', { message: ' ¿Hay novedades? ' }), { values: { message: '¿Hay novedades?' } });
});

test('obligatorios: el primero que falte', () => {
  assert.deepEqual(readAction('resolve', { note: 'Se relanzó', what: '  ' }), { missing: '¿Qué ha ocurrido?' });
  assert.deepEqual(readAction('resolve', { note: 'Se relanzó', what: 'Se paró' }), { missing: '¿Cómo se ha resuelto?' }, 'sin categoría de cierre');
});

test('el botón de enviar empieza apagado (salvo con lo obligatorio ya escrito de serie) y solo se enciende con todos los obligatorios', () => {
  assert.match(actionForm('contact', 'INC1'), /type="submit"[^>]*disabled/);
  assert.doesNotMatch(actionForm('chase', 'INC1'), /type="submit"[^>]*disabled/, 'reclamar trae su mensaje de serie');
  assert.equal(isComplete('chase', { message: '  ' }), false);
  assert.equal(isComplete('chase', { message: '¿Hay novedades?' }), true);
});

test('contactar con el centro: el mensaje, obligatorio, y sin el aviso de Remedy (lo dice al enviar)', () => {
  const html = actionForm('contact', 'INC1');
  assert.match(html, /<h3>Contactar con el centro<\/h3><span>INC1<\/span>/);
  assert.match(html, /<span>Mensaje al centro<\/span><textarea id="iss-f-message" name="message" rows="7"><\/textarea><small>Queda en Seguimiento como nota pública: la verá el centro\.<\/small>/);
  assert.match(html, /type="submit"[^>]*disabled>Enviar al centro</);
  assert.doesNotMatch(html, /iss-act-note/);
  assert.deepEqual(readAction('contact', { message: '  ' }), { missing: 'Mensaje al centro' });
  assert.deepEqual(readAction('contact', { message: ' ¿Desde qué inducción falla? ' }), { values: { message: '¿Desde qué inducción falla?' } });
});

test('el mensaje al centro, como nota pública', () => {
  assert.deepEqual(contactNote('¿Desde qué inducción falla?'), { body: '¿Desde qué inducción falla?', visibility: 'public' });
});

test('reclamar: su ventana, con el aviso de dónde queda (Seguimiento, Remedy y, con el Sandbox, su Jira)', () => {
  const html = actionForm('chase', 'INC<1>');
  assert.match(html, /<h3>Reclamar respuesta<\/h3><span>INC&lt;1&gt;<\/span>/);
  // con el mensaje de serie, que se puede retocar; ya se puede reclamar
  assert.ok(html.includes('<textarea id="iss-f-message" name="message" rows="5">Hola,\n\nHay alguna novedad con respecto a esta incidencia? Nos podríais actualizar?\n\nGracias</textarea>'));
  assert.ok(html.includes('<button type="submit" class="lab-btn primary">Reclamar</button>'), 'sin desactivar');
  assert.ok(actionForm('contact', 'INC1').includes('class="lab-btn primary" disabled>'), 'sin mensaje de serie, apagado hasta escribir');
  assert.match(html, /Queda como nota en Seguimiento y en Remedy; con el Sandbox, también como comentario en su Jira/);
});
