import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comoNotasDeSia, issue, jiraFalso, lecturaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../compartido/pruebas/constantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { escalarIssue } from '../escalar-issue.js';
import { enRemedyFalso, notasDejadas, piezasCon } from './ayudantes.js';
import { ESCALADO, HASTA_EL_ANALISIS, UNIR, VIVO } from './constantes.js';

const MIA = { assignee: 'ANA LOPEZ', worklog: HASTA_EL_ANALISIS, notes: 'Buenos días, no sale la ola' };
// lo que responde la ruta: 200 con lo hecho o el error con su estado
const escalar = (piezas, cuerpo = ESCALADO, id = 'INC1') => escalarIssue(piezas, QUIEN, id, cuerpo)
  .then((body) => ({ status: 200, body }), (error) => ({ status: error.status, body: { error: error.message } }));

test('escalar de nuevo: la nota [NUEVO ESCALADO], la carta al centro, Pendiente de proveedor y los antecedentes con Jira', async () => {
  const piezas = piezasCon([issue('INC1', MIA)]);
  const r = await escalar(piezas, { ...ESCALADO, target: 'SISUPAC · SISU', jiraFound: 'ERA-1' });
  assert.deepEqual(r, { status: 200, body: { ok: true, sent: false, note: true, notified: true, background: 'added' } });
  const notas = notasDejadas(piezas.platform);
  assert.deepEqual(notas.map(([etiqueta, visibilidad]) => [etiqueta, visibilidad]), [['NUEVO ESCALADO', 'internal'], [null, 'public'], ['ANTECEDENTES', 'internal']]);
  assert.equal(notas[0][2], 'Escalada a SISUPAC · SISU. Timeouts');
  assert.match(notas[1][2], /^Hola,\n\nHemos trasladado la incidencia INC1 al equipo responsable \(SISUPAC · SISU\)/);
  assert.equal(notas[2][2], 'Sin antecedentes ni Jira abierto\nAntecedentes en Jira (al escalar): un escalado parecido (ERA-1), ninguno del mismo problema: se crea uno nuevo.');
  assert.deepEqual(piezas.enRemedy.hechas.filter(([que]) => que === 'cambiar'), [['cambiar', 'INC1', { Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' }]]);
});

test('escalar a un N3: la etiqueta ITD y bug del sistema; una Resuelta no pasa a Pendiente ni avisa al centro', async () => {
  const piezas = piezasCon([issue('INC1', { ...MIA, tags: 'PRIO' })]);
  assert.equal((await escalar(piezas, { ...ESCALADO, level: 'N3' })).body.categorized, true);
  assert.deepEqual(piezas.enRemedy.hechas.filter(([que]) => que === 'cambiar').at(-1)[2], { TAGS: 'PRIO;ITD', 'Categorization Tier 3': 'BUG DEL SISTEMA', 'Product Name': 'GESTION' });
  const resuelta = piezasCon([issue('INC1', { ...MIA, status: 'RESOLVED' })]);
  assert.deepEqual((await escalar(resuelta)).body, { ok: true, sent: false, note: true, notified: false, background: 'added' });
  assert.deepEqual([resuelta.enRemedy.hechas.filter(([que]) => que === 'cambiar'), notasDejadas(resuelta.platform).map(([etiqueta]) => etiqueta)], [[], ['NUEVO ESCALADO', 'ANTECEDENTES']]);
});

test('escalar a otro equipo, escrito a mano: así va en la carta al centro', async () => {
  const piezas = piezasCon([issue('INC1', MIA)]);
  await escalar(piezas, { ...ESCALADO, dest: 'other', destOther: ' Equipo de redes ' });
  assert.match(notasDejadas(piezas.platform)[1][2], /al equipo responsable \(Equipo de redes\) para que la revise/);
});

test('escalar: los antecedentes míos aún editables se completan (en SIA se edita; en Remedy, una nueva)', async () => {
  const mia = { id: 5, tag: 'ANTECEDENTES', author_id: ANA.id, body: 'Sin antecedentes', created_at: '2026-10-28T11:00:00Z', visibility: 'internal' };
  const otra = { ...mia, id: 6, tag: 'ANALISIS', created_at: '2026-10-28T11:30:00Z' };
  const piezas = piezasCon([issue('INC1', MIA)], { respuestas: { platform_issue_notes: [mia, otra, { ...mia, id: 4, created_at: '2026-10-28T10:00:00Z' }] } });
  assert.equal((await escalar(piezas)).body.background, 'edited');
  assert.deepEqual(piezas.platform.llamadas.find(([, funcion]) => funcion === 'platform_edit_issue_note')[2], { p_note: 5, p_body: 'Sin antecedentes\nAntecedentes en Jira (al escalar): ningún escalado del mismo problema.' });
  assert.deepEqual(piezas.enRemedy.hechas.at(-1), ['anotar', 'INC1', { 'Detailed Description': '[ANTECEDENTES] Sin antecedentes\nAntecedentes en Jira (al escalar): ningún escalado del mismo problema.', 'View Access': 'Internal' }]);
  const vieja = piezasCon([issue('INC1', MIA)], { respuestas: { platform_issue_notes: [{ ...mia, created_at: '2026-10-26T10:00:00Z' }] } });
  assert.equal((await escalar(vieja)).body.background, 'added', 'pasado el plazo, una nueva');
});

test('escalar: lo que Remedy no acepta se dice y lo demás sigue', async () => {
  const piezas = piezasCon([issue('INC1', MIA)], { enRemedy: enRemedyFalso({ cambiar: new Error('caído'), anotar: new Error('caído') }) });
  const r = await escalar(piezas, { ...ESCALADO, level: 'N3' });
  assert.equal(r.status, 200);
  const sinRemedy = 'Nota guardada en SIA, pero no en Remedy: caído';
  assert.equal(r.body.warning, [sinRemedy, sinRemedy, 'Nota anotada, pero no pasó a Pendiente en Remedy: caído', sinRemedy, 'No se pudo marcar como escalada a un N3 en Remedy: caído'].join(' '),
    'las dos notas, Pendiente, los antecedentes y N3');
  const editada = piezasCon([issue('INC1', MIA)], { enRemedy: enRemedyFalso({ anotar: new Error('no') }), respuestas: { platform_issue_notes: [{ id: 5, tag: 'ANTECEDENTES', author_id: ANA.id, body: 'x', created_at: '2026-10-28T11:00:00Z' }] } });
  assert.match((await escalar(editada)).body.warning, /Antecedentes completados en SIA, pero no en Remedy: no$/);
});

test('unir a un Jira vivo: se vincula (número, Pendiente, la nota con el comentario, la carta y el comentario en Jira)', async () => {
  const piezas = piezasCon([issue('INC1', MIA)], { jira: jiraFalso({ tickets: { 'ERA-7': VIVO } }) });
  assert.deepEqual(await escalar(piezas, { ...UNIR, comment: ` ${UNIR.comment} ` }), { status: 200, body: { ok: true, key: 'ERA-7', vendor: 'ERA-7', jira: 'commented', notified: true, sent: true } });
  assert.deepEqual(notasDejadas(piezas.platform).map(([etiqueta, , texto]) => [etiqueta, texto.slice(0, 28)]), [['ACTUALIZAR ESCALADO', 'Otra más del mismo problema'], [null, 'Hola,\n\nLa incidencia INC1 es']]);
  assert.deepEqual(piezas.jira.hechas, [['comentar', 'ERA-7', 'Otra más del mismo problema']]);
  const n3 = piezasCon([issue('INC1', MIA)], { jira: jiraFalso({ tickets: { 'ERA-7': VIVO } }) });
  assert.equal((await escalar(n3, { ...UNIR, level: 'N3' })).body.categorized, true);
});

test('unir a una incidencia de Remedy viva; no a un ticket que no vale, al que ya está unida o en estado final', async () => {
  const remedy = piezasCon([issue('INC1', MIA)], { lectura: lecturaFalsa({ incidencias: [issue('INC000000000009')] }) });
  assert.equal((await escalar(remedy, { ...UNIR, linkedOther: 'INC000000000009' })).body.jira, 'skipped');
  for (const [cuerpo, issueCon, jira, respuesta] of [
    [{ ...UNIR, linkedOther: 'ERA-1 ERA-2' }, {}, jiraFalso(), { status: 400, body: { error: 'El ticket al que unirla no es válido: PROYECTO-número o INC y 12 dígitos.' } }],
    [UNIR, { vendorTicket: 'itd: era-7' }, jiraFalso(), { status: 409, body: { error: 'Ya está unida a ERA-7.' } }],
    [{ ...UNIR, linked: 'ERA-7', linkedOther: '' }, {}, jiraFalso({ tickets: { 'ERA-7': { ...VIVO, done: true, status: 'Cerrado' } } }), { status: 409, body: { error: 'ERA-7 está en un estado final (Cerrado): solo se vincula a un escalado vivo. Si el problema sigue, escala de nuevo.' } }],
  ]) {
    const piezas = piezasCon([issue('INC1', { ...MIA, ...issueCon })], { jira });
    assert.deepEqual(await escalar(piezas, cuerpo), respuesta);
    assert.deepEqual([piezas.enRemedy.hechas, notasDejadas(piezas.platform)], [[], []]);
  }
});

for (const [caso, ruta, issues, cuerpo, respuesta] of [
  ['la de otra persona, aunque lo enviado no valga', 'INC1', [issue('INC1')], null, { status: 403, body: { error: 'Solo puedes escalar tus incidencias.' } }],
  ['una pendiente de un tercero', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', status: 'PENDING', worklog: HASTA_EL_ANALISIS })], ESCALADO, { status: 409, body: { error: 'Esta issue ya espera a un tercero o está cerrada.' } }],
  ['un borrador que no vale', 'INC1', [issue('INC1', MIA)], { mode: 'x' }, { status: 400, body: { error: 'El borrador no es válido.' } }],
  ['sin a qué equipo', 'INC1', [issue('INC1', MIA)], { reason: 'x' }, { status: 400, body: { error: 'Falta: a qué equipo se escala.' } }],
]) {
  test(`${caso}: no se escala`, async () => {
    const piezas = piezasCon(issues);
    assert.deepEqual(await escalar(piezas, cuerpo, ruta), respuesta);
    assert.deepEqual(piezas.enRemedy.hechas, []);
  });
}

test('con las notas del método escritas en SIA, también se escala', async () => {
  const piezas = piezasCon([issue('INC1', { assignee: 'ANA LOPEZ' })], { respuestas: { platform_issue_notes: comoNotasDeSia(HASTA_EL_ANALISIS) } });
  assert.equal((await escalar(piezas)).body.ok, true);
});
