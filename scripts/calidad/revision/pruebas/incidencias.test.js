import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { haceDias, issueDeRevision, minutoDe, ponerFotoDeRevision } from '../ayudantes-foto.js';
import { nuevasCuentas } from '../ayudantes.js';
import { conSesiones } from './ayudantes.js';
import { AHORA_DE_REVISION, ELENA_ID, LUIS_ID, MARTA_ID, PAULA_ID, REGLA_DE_SERIE } from './constantes.js';

test('la hora al minuto, como en la foto de Remedy', () => assert.deepEqual([minutoDe(new Date('2026-01-02T03:04:59')), haceDias(AHORA_DE_REVISION, 1), haceDias(AHORA_DE_REVISION, 0, 10)], ['2026-01-02 03:04', '2026-12-02 09:00', '2026-12-03 09:50']));

test('una issue de la revisión: abierta, sin responsable si no lo trae, con su categoría, su motivo si lo trae y, si se pide, las notas del método', () => {
  const issue = issueDeRevision({ id: 'INC1', status: 'IN_PROGRESS', dias: 1, metodo: true, text: 'x' }, AHORA_DE_REVISION);
  assert.deepEqual([issue.reported, issue.modified, issue.resolved, issue.assignee, issue.category, issue.vendorTicket, issue.worklog.map(({ at, who }) => [at, who]).slice(0, 2), issue.worklog.length], ['2026-12-02 09:00', '2026-12-02 09:00', '', '', 'ECOM › EWMS', '', [['2026-12-02 09:10', 'ELENA'], ['2026-12-02 09:11', 'ELENA']], 5]);
  assert.deepEqual([issue.reason, issueDeRevision({ id: 'INC3', status: 'PENDING', dias: 2, reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' }, AHORA_DE_REVISION).reason], ['', 'THIRD_PARTY_VENDOR_ACTION_REQD']);
  assert.equal(issueDeRevision({ id: 'INC4', status: 'IN_PROGRESS', dias: 1, assignee: 'JAVIER VARELA GONZALEZ' }, AHORA_DE_REVISION).assignee, 'JAVIER VARELA GONZALEZ');
  assert.deepEqual([issueDeRevision({ id: 'INC2', status: 'RESOLVED', dias: 0, vendorTicket: 'SISUPAC-1' }, AHORA_DE_REVISION).resolved, issueDeRevision({ id: 'INC2', status: 'RESOLVED', dias: 0 }, AHORA_DE_REVISION).worklog], ['2026-12-03 09:50', []]);
});

test('la foto de la revisión y su Jira de prueba quedan en el workspace del bridge', (t) => {
  const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-revision-foto-'));
  t.after(() => fs.rmSync(casa, { recursive: true }));
  ponerFotoDeRevision(casa, AHORA_DE_REVISION);
  const foto = JSON.parse(fs.readFileSync(path.join(casa, 'issues', 'foto.json'), 'utf8'));
  assert.deepEqual([foto.taken, foto.issues.length, foto.issues.filter(({ status }) => status === 'ASSIGNED').length, JSON.parse(fs.readFileSync(path.join(casa, 'issues', 'jira-prueba.json'), 'utf8'))], [AHORA_DE_REVISION.toISOString(), 19, 5, { 'SISUPAC-9211': { state: 'resolved', at: '2026-12-03 09:30' } }]);
});

test('lo de las issues pide sesión', async () => assert.deepEqual(await (await conSesiones(nuevasCuentas())).sinSesion('platform_issue_claims'), { status: 401, cuerpo: { message: 'JWT inválido' } }));

test('lo cogido de serie: siete de Elena y tres de Marta, que no entra', async () => {
  const { cuerpo } = await (await conSesiones(nuevasCuentas())).comoElena('platform_issue_claims');
  assert.deepEqual(cuerpo.map(({ issue_id: issue, user_id: quien, user_name: nombre }) => [issue, quien, nombre]), [['INC000027680005', ELENA_ID, 'Elena'], ['INC000027680006', MARTA_ID, 'Marta'], ['INC000027680007', ELENA_ID, 'Elena'], ['INC000027680008', MARTA_ID, 'Marta'], ['INC000027680009', ELENA_ID, 'Elena'], ['INC000027680010', MARTA_ID, 'Marta'], ['INC000027680011', ELENA_ID, 'Elena'], ['INC000027680012', ELENA_ID, 'Elena'], ['INC000027680013', ELENA_ID, 'Elena'], ['INC000027680014', ELENA_ID, 'Elena']]);
});

test('el equipo de Issues: quien tiene la vista, con los dos orígenes, y Marta y Paula, con los suyos', async () => assert.deepEqual((await (await conSesiones(nuevasCuentas())).comoElena('platform_issue_teammates')).cuerpo, [{ id: ELENA_ID, name: 'Elena', groups: ['SGA', 'SISU'] }, { id: MARTA_ID, name: 'Marta', groups: ['SGA', 'SISU'] }, { id: PAULA_ID, name: 'Paula', groups: ['SGA'] }]));

test('las reglas: la básica primero; se crean, se cambian y se borran, sin repetir nombre ni tocar la básica', async () => {
  const { comoElena } = await conSesiones(nuevasCuentas());
  assert.deepEqual((await comoElena('platform_list_rules')).cuerpo, [REGLA_DE_SERIE]);
  const { cuerpo: id } = await comoElena('platform_save_rule', { p_rule: null, p_name: 'Antiguas', p_criteria: ['age'] });
  assert.deepEqual([(await comoElena('platform_save_rule', { p_rule: null, p_name: 'Altas', p_criteria: ['high'] })).status, (await comoElena('platform_list_rules')).cuerpo.map(({ name }) => name)], [200, ['Regla básica', 'Altas', 'Antiguas']]);
  assert.deepEqual(await comoElena('platform_save_rule', { p_rule: null, p_name: 'antiguas', p_criteria: ['age'] }), { status: 409, cuerpo: { code: '23505', message: 'Ya hay una regla con ese nombre.' } });
  assert.deepEqual(await comoElena('platform_save_rule', { p_rule: MARTA_ID, p_name: 'Otra', p_criteria: ['age'] }), { status: 404, cuerpo: { code: 'P0002', message: 'Esa regla no existe.' } });
  assert.deepEqual([await comoElena('platform_save_rule', { p_rule: id, p_name: 'Antiguas primero', p_criteria: ['age', 'prio'] }), (await comoElena('platform_list_rules')).cuerpo.at(-1)], [{ status: 200, cuerpo: id }, { id, name: 'Antiguas primero', criteria: ['age', 'prio'], builtin: false }]);
  assert.deepEqual(await comoElena('platform_save_rule', { p_rule: REGLA_DE_SERIE.id, p_name: 'Regla básica', p_criteria: ['age'] }), { status: 200, cuerpo: REGLA_DE_SERIE.id });
  assert.deepEqual([await comoElena('platform_delete_rule', { p_rule: REGLA_DE_SERIE.id }), await comoElena('platform_delete_rule', { p_rule: MARTA_ID })], [{ status: 403, cuerpo: { code: '42501', message: 'La regla básica no se borra.' } }, { status: 404, cuerpo: { code: 'P0002', message: 'Esa regla no existe.' } }]);
  assert.deepEqual([(await comoElena('platform_delete_rule', { p_rule: id })).status, (await comoElena('platform_list_rules')).cuerpo.map(({ name, builtin }) => [name, builtin])], [204, [['Regla básica', true], ['Altas', false]]]);
});

test('de serie, Marta le ha traspasado a Elena una de las que lleva, con su motivo y su hora', async () => {
  const { comoElena } = await conSesiones(nuevasCuentas());
  assert.deepEqual([(await comoElena('platform_my_transfers')).cuerpo.map(({ issue_id: issue, from_name: de, reason, happened_at: cuando }) => [issue, de, reason, Number.isNaN(Date.parse(cuando))]), (await comoElena('platform_issue_events', { p_issue: 'INC000027680005' })).cuerpo.map(({ action, from_name: de, to_name: a }) => [action, de, a])], [[['INC000027680005', 'Marta', 'Es de su centro: lo lleva ella.', false]], [['transferred', 'Marta', 'Elena']]]);
});

test('coger la siguiente se queda con la primera libre y lo apunta; sin libres, nada', async () => {
  const { comoElena } = await conSesiones(nuevasCuentas());
  assert.deepEqual([(await comoElena('platform_claim_next_issue', { p_candidates: ['INC000027680005', 'INC000027680001'] })).cuerpo, (await comoElena('platform_claim_next_issue', { p_candidates: ['INC000027680001'] })).cuerpo], ['INC000027680001', null]);
  assert.deepEqual((await comoElena('platform_issue_events', { p_issue: 'INC000027680001' })).cuerpo.map(({ id, action, actor_name: quien, from_name: de, to_name: a }) => [id, action, quien, de, a]), [[1, 'claimed', 'Elena', null, 'Elena']]);
  assert.deepEqual((await comoElena('platform_my_issue_events', { p_since: '2026-01-01' })).cuerpo.map(({ issue_id: issue, action }) => [issue, action]), [['INC000027680005', 'received'], ['INC000027680001', 'claimed']]);
});

test('devolver a la cola, solo la propia', async () => {
  const { comoElena } = await conSesiones(nuevasCuentas());
  assert.deepEqual([await comoElena('platform_release_issue', { p_issue: 'INC000027680005' }), await comoElena('platform_release_issue', { p_issue: 'INC000027680005' })], [{ status: 204, cuerpo: null }, { status: 403, cuerpo: { code: '42501', message: 'Esa issue no es tuya.' } }]);
  assert.deepEqual([(await comoElena('platform_issue_claims')).cuerpo.some(({ issue_id: issue }) => issue === 'INC000027680005'), (await comoElena('platform_my_issue_events')).cuerpo.map(({ action }) => action)], [false, ['received', 'released']]);
});

test('pasar a mi mesa la de otra persona, traspasarla con su motivo y asignarla', async () => {
  const { comoElena, comoLuis } = await conSesiones(nuevasCuentas());
  assert.equal((await comoLuis('platform_take_issue', { p_issue: 'INC000027680008' })).status, 204);
  assert.deepEqual(await comoElena('platform_transfer_issue', { p_issue: 'INC000027680008', p_to: MARTA_ID, p_comment: 'x' }), { status: 403, cuerpo: { code: '42501', message: 'Esa issue no es tuya.' } });
  assert.equal((await comoLuis('platform_transfer_issue', { p_issue: 'INC000027680008', p_to: ELENA_ID, p_comment: 'Es de tu centro.' })).status, 204);
  assert.deepEqual((await comoElena('platform_my_transfers')).cuerpo.map(({ issue_id: issue, from_name: de, reason }) => [issue, de, reason]), [['INC000027680005', 'Marta', 'Es de su centro: lo lleva ella.'], ['INC000027680008', 'Luis', 'Es de tu centro.']]);
  assert.deepEqual((await comoElena('platform_issue_events', { p_issue: 'INC000027680008' })).cuerpo.map(({ action, actor_name: quien, from_name: de, to_name: a }) => [action, quien, de, a]), [['taken', 'Luis', 'Marta', 'Luis'], ['transferred', 'Luis', 'Luis', 'Elena']]);
  assert.deepEqual((await comoLuis('platform_my_issue_events')).cuerpo.map(({ action }) => action), ['received', 'handed']);
  assert.equal((await comoElena('platform_assign_issue', { p_issue: 'INC000027680008', p_to: MARTA_ID })).status, 204);
  assert.deepEqual([(await comoElena('platform_issue_claims')).cuerpo.find(({ issue_id: issue }) => issue === 'INC000027680008').user_name, (await comoElena('platform_my_transfers')).cuerpo.map(({ issue_id: issue }) => issue), (await comoElena('platform_my_issue_events')).cuerpo.map(({ action }) => action)], ['Marta', ['INC000027680005'], ['received', 'received']]);
  assert.deepEqual((await comoElena('platform_issue_notes', { p_issue: 'INC000027680008' })).cuerpo.map(({ kind, body, author_id: autor }) => [kind, body, autor]), [['transfer', 'Es de tu centro.', LUIS_ID]]);
});

test('las notas: la privada solo la ve quien la escribe y solo él la edita', async () => {
  const { comoElena, comoLuis } = await conSesiones(nuevasCuentas());
  const { cuerpo: privada } = await comoElena('platform_add_issue_note', { p_issue: 'INC1', p_body: 'Llamar mañana', p_visibility: 'private', p_tag: 'CALLKO' });
  const { cuerpo: interna } = await comoElena('platform_add_issue_note', { p_issue: 'INC1', p_body: 'Revisado', p_visibility: 'internal', p_tag: null });
  assert.deepEqual([privada, interna, (await comoLuis('platform_issue_notes', { p_issue: 'INC1' })).cuerpo.map(({ id }) => id), (await comoElena('platform_issue_notes', { p_issue: 'INC1' })).cuerpo.map(({ id, tag, edited_at: editada }) => [id, tag, editada])], [1, 2, [2], [[1, 'CALLKO', null], [2, null, null]]]);
  assert.deepEqual([await comoLuis('platform_edit_issue_note', { p_note: 2, p_body: 'x' }), await comoElena('platform_edit_issue_note', { p_note: 2, p_body: 'Revisado otra vez' })], [{ status: 403, cuerpo: { code: '42501', message: 'Solo puedes editar tus propias notas.' } }, { status: 204, cuerpo: null }]);
  const [editada] = (await comoLuis('platform_issue_notes', { p_issue: 'INC1' })).cuerpo;
  assert.deepEqual([editada.body, typeof editada.edited_at], ['Revisado otra vez', 'string']);
});

test('una issue de la revisión trae sus hijas de Remedy si las lleva; si no, ninguna', () => {
  assert.deepEqual([issueDeRevision({ id: 'INC1', status: 'IN_PROGRESS', dias: 1, related: 'INC2' }, AHORA_DE_REVISION).related, issueDeRevision({ id: 'INC1', status: 'IN_PROGRESS', dias: 1 }, AHORA_DE_REVISION).related], ['INC2', '']);
});

test('vincular y agrupar: solo desde la propia y sin nada ya en familia; pasan a quien tiene la padre con sus notas; quitar, solo la relación de la propia, con la nota ACT que lo corrige en la hija y en la padre', async () => {
  const { comoElena } = await conSesiones(nuevasCuentas());
  assert.deepEqual((await comoElena('platform_issue_links')).cuerpo, []);
  assert.deepEqual(await comoElena('platform_join_recurrence', { p_issue: 'INC000027680006', p_parent: 'INC000027680011', p_recurrence: 'r', p_background: 'a' }), { status: 403, cuerpo: { code: '42501', message: 'Esa issue no es tuya.' } });
  assert.deepEqual(await comoElena('platform_join_recurrence', { p_issue: 'INC000027680012', p_parent: 'INC000027680010', p_recurrence: 'Recurrente con INC000027680010.', p_background: 'Sin antecedentes.' }), { status: 200, cuerpo: 'Marta' });
  assert.deepEqual([(await comoElena('platform_issue_claims')).cuerpo.find(({ issue_id: issue }) => issue === 'INC000027680012').user_name, (await comoElena('platform_issue_notes', { p_issue: 'INC000027680012' })).cuerpo.map(({ tag, body }) => [tag, body])], ['Marta', [['RECURRENCIA', 'Recurrente con INC000027680010.'], ['ANTECEDENTES', 'Sin antecedentes.']]]);
  assert.deepEqual(await comoElena('platform_join_recurrence', { p_issue: 'INC000027680013', p_parent: 'INC000027680012', p_recurrence: 'r', p_background: 'a' }), { status: 400, cuerpo: { code: '22023', message: 'Esa incidencia ya está en una familia.' } });
  assert.deepEqual(await comoElena('platform_create_recurrence_group', { p_issue: 'INC000027680013', p_parent: 'INC000027680001', p_members: ['INC000027680001', 'INC000027680013', 'INC000027680014'], p_note: 'Nuevo grupo: pedido.' }), { status: 200, cuerpo: 'Elena' });
  assert.deepEqual((await comoElena('platform_issue_claims')).cuerpo.filter(({ issue_id: issue }) => ['INC000027680001', 'INC000027680013', 'INC000027680014'].includes(issue)).map(({ issue_id: issue, user_name: nombre }) => [issue, nombre]).sort(), [['INC000027680001', 'Elena'], ['INC000027680013', 'Elena'], ['INC000027680014', 'Elena']]);
  assert.deepEqual(await comoElena('platform_create_recurrence_group', { p_issue: 'INC000027680005', p_parent: 'INC000027680005', p_members: ['INC000027680005', 'INC000027680014'], p_note: 'x' }), { status: 400, cuerpo: { code: '22023', message: 'Esa incidencia ya está en una familia.' } });
  assert.deepEqual((await comoElena('platform_issue_links')).cuerpo, [{ parent_id: 'INC000027680010', child_id: 'INC000027680012' }, { parent_id: 'INC000027680001', child_id: 'INC000027680013' }, { parent_id: 'INC000027680001', child_id: 'INC000027680014' }]);
  assert.deepEqual(await comoElena('platform_unlink_issues', { p_issue: 'INC000027680012', p_child: 'INC000027680012' }), { status: 403, cuerpo: { code: '42501', message: 'Esa issue no es tuya.' } });
  assert.deepEqual(await comoElena('platform_unlink_issues', { p_issue: 'INC000027680005', p_child: 'INC000027680013' }), { status: 404, cuerpo: { code: 'P0002', message: 'Esa relación no existe.' } });
  assert.equal((await comoElena('platform_unlink_issues', { p_issue: 'INC000027680001', p_child: 'INC000027680013' })).status, 204);
  assert.equal((await comoElena('platform_issue_links')).cuerpo.length, 2);
  const correcciones = async (issue) => (await comoElena('platform_issue_notes', { p_issue: issue })).cuerpo.filter(({ tag }) => tag === 'ACT').map(({ body }) => body);
  assert.deepEqual([await correcciones('INC000027680013'), await correcciones('INC000027680001')], [['Corrección: ya no es hija de INC000027680001; se quita la relación de recurrencia.'], ['Corrección: INC000027680013 ya no es su hija; se quita la relación de recurrencia.']]);
});

test('crear un grupo pasa todas a quien lo crea, aunque la padre la tenga otra; la nota de recurrencia queda en todas; los antecedentes, una vez en la padre y su nota en todas', async () => {
  const { comoElena } = await conSesiones(nuevasCuentas());
  assert.deepEqual(await comoElena('platform_create_recurrence_group', { p_issue: 'INC000027680012', p_parent: 'INC000027680010', p_members: ['INC000027680010', 'INC000027680012'], p_note: 'Nuevo grupo: etiquetas.' }), { status: 200, cuerpo: 'Elena' });
  assert.deepEqual((await comoElena('platform_issue_claims')).cuerpo.filter(({ issue_id: issue }) => ['INC000027680010', 'INC000027680012'].includes(issue)).map(({ user_name: nombre }) => nombre), ['Elena', 'Elena']);
  assert.deepEqual(await comoElena('platform_record_background', { p_issue: 'INC000027680006', p_owner: 'INC000027680006', p_members: ['INC000027680006'], p_body: 'x', p_backgrounds: [] }), { status: 403, cuerpo: { code: '42501', message: 'Esa issue no es tuya.' } });
  const anotar = { p_issue: 'INC000027680012', p_owner: 'INC000027680010', p_members: ['INC000027680010', 'INC000027680012'], p_body: 'Antecedentes en Remedy: INC000027680018 (Pistolas sin red tras la actualización).', p_backgrounds: ['INC000027680018'] };
  assert.deepEqual([(await comoElena('platform_record_background', anotar)).status, (await comoElena('platform_record_background', anotar)).status], [204, 204]);
  assert.deepEqual((await comoElena('platform_issue_backgrounds')).cuerpo, [{ owner_id: 'INC000027680010', background_id: 'INC000027680018' }]);
  assert.equal((await comoElena('platform_issue_notes', { p_issue: 'INC000027680010' })).cuerpo.filter(({ tag }) => tag === 'ANTECEDENTES').length, 2);
  assert.deepEqual((await comoElena('platform_issue_notes', { p_issue: 'INC000027680010' })).cuerpo.filter(({ tag }) => tag === 'RECURRENCIA').map(({ body }) => body), ['Nuevo grupo: etiquetas.']);
});

test('añadir al grupo: solo desde la propia y sin nada ya en familia; cuelgan de la padre y pasan a quien la tiene, con sus notas', async () => {
  const { comoElena } = await conSesiones(nuevasCuentas());
  const notas = { p_parent: 'INC000027680010', p_recurrence: 'Recurrente con INC000027680010.', p_background: 'Sin antecedentes.' };
  await comoElena('platform_create_recurrence_group', { p_issue: 'INC000027680012', p_parent: 'INC000027680010', p_members: ['INC000027680010', 'INC000027680012'], p_note: 'Nuevo grupo: etiquetas.' });
  assert.deepEqual([await comoElena('platform_add_to_group', { ...notas, p_issue: 'INC000027680006', p_members: ['INC000027680003'] }), await comoElena('platform_add_to_group', { ...notas, p_issue: 'INC000027680012', p_members: ['INC000027680012'] })], [{ status: 403, cuerpo: { code: '42501', message: 'Esa issue no es tuya.' } }, { status: 400, cuerpo: { code: '22023', message: 'Esa incidencia ya está en una familia.' } }]);
  assert.deepEqual(await comoElena('platform_add_to_group', { ...notas, p_issue: 'INC000027680012', p_members: ['INC000027680003', 'INC000027680004'] }), { status: 200, cuerpo: 'Elena' });
  assert.deepEqual([
    (await comoElena('platform_issue_links')).cuerpo.filter(({ child_id: hija }) => ['INC000027680003', 'INC000027680004'].includes(hija)).map(({ parent_id: padre }) => padre),
    (await comoElena('platform_issue_claims')).cuerpo.filter(({ issue_id: issue }) => ['INC000027680003', 'INC000027680004'].includes(issue)).map(({ user_name: nombre }) => nombre),
    (await comoElena('platform_issue_notes', { p_issue: 'INC000027680004' })).cuerpo.map(({ tag, body }) => [tag, body]),
  ], [['INC000027680010', 'INC000027680010'], ['Elena', 'Elena'], [['RECURRENCIA', 'Recurrente con INC000027680010.'], ['ANTECEDENTES', 'Sin antecedentes.']]]);
});

test('vincular y añadir a una padre que no tiene nadie: la padre y las que entran pasan a quien lo hace; agrupar desde una que no es tuya no se deja', async () => {
  const { comoElena } = await conSesiones(nuevasCuentas());
  const notas = { p_recurrence: 'Recurrente.', p_background: 'Sin antecedentes.' };
  const vinculada = await comoElena('platform_join_recurrence', { ...notas, p_issue: 'INC000027680012', p_parent: 'INC000027680001' });
  const anadidas = await comoElena('platform_add_to_group', { ...notas, p_issue: 'INC000027680013', p_parent: 'INC000027680002', p_members: ['INC000027680003'] });
  const ajena = await comoElena('platform_create_recurrence_group', { p_issue: 'INC000027680006', p_parent: 'INC000027680006', p_members: ['INC000027680006', 'INC000027680004'], p_note: 'x' });
  const tienen = (await comoElena('platform_issue_claims')).cuerpo.filter(({ issue_id: issue }) => ['INC000027680001', 'INC000027680002', 'INC000027680003', 'INC000027680012'].includes(issue)).map(({ issue_id: issue, user_name: nombre }) => [issue, nombre]).sort();
  assert.deepEqual([vinculada, anadidas, ajena, tienen], [
    { status: 200, cuerpo: 'Elena' },
    { status: 200, cuerpo: 'Elena' },
    { status: 403, cuerpo: { code: '42501', message: 'Esa issue no es tuya.' } },
    [['INC000027680001', 'Elena'], ['INC000027680002', 'Elena'], ['INC000027680003', 'Elena'], ['INC000027680012', 'Elena']],
  ]);
});
