import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createHandler } from '../../../entorno-falso/remedy/http.js';
import { createRemedy } from '../../../entorno-falso/remedy/remedy.js';
import { createSessions } from '../../../entorno-falso/remedy/sessions.js';
import { seedOf } from '../../../entorno-falso/remedy/seed.js';
import { DEMO_ROWS } from '../../../entorno-falso/remedy/demo.js';
import { createRemedyClient } from '../../../remedy/client.js';
import { escrituraEnRemedy, fotoDeRemedy, lecturaDeRemedy } from '../remedy.js';

// La foto leída del Remedy falso de verdad, por red, con sus incidencias de prueba: así se comprueba que sus consultas
// las entiende Helix como las escribe SIA
const remedyDePrueba = async (t) => {
  const falso = createRemedy(seedOf(DEMO_ROWS));
  const servidor = http.createServer(createHandler({ remedy: falso, sessions: createSessions({ users: { ana: { password: 'clave', access: 'write' } } }), save: () => {} }));
  await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
  t.after(() => servidor.close());
  return { falso, remedy: createRemedyClient({ config: () => ({ baseUrl: `http://127.0.0.1:${servidor.address().port}`, user: 'ana', password: 'clave' }) }) };
};

test('del Remedy falso, las del grupo con sus notas, su historial y su recurrencia', async (t) => {
  const { falso, remedy } = await remedyDePrueba(t);
  falso.create({ login: 'ana', access: 'write' }, 'HPD:Associations', { 'Request ID01': 'INC000000900002', 'Request ID02': 'INC000000900001', 'Association Type01': 'Duplicate of' });
  const { issues } = await fotoDeRemedy(remedy, new Date('2026-12-05T10:00:00Z'));
  assert.deepEqual(issues.map(({ id, status, parent, children }) => [id, status, parent, children]), [
    ['INC000000900001', 'ASSIGNED', '', ['INC000000900002']], ['INC000000900002', 'ASSIGNED', 'INC000000900001', []], ['INC000000900003', 'IN_PROGRESS', '', []],
    ['INC000000900004', 'PENDING', '', []], ['INC000000900005', 'RESOLVED', '', []],
  ]);
  const pendiente = issues[3];
  assert.deepEqual([pendiente.center, pendiente.reason, pendiente.vendorTicket, pendiente.sisu, issues[1].sisu], ['900104', 'THIRD_PARTY_VENDOR_ACTION_REQD', 'SISUPAC-9001', false, true]);
  assert.deepEqual(pendiente.worklog.map(({ text }) => text), ['[ANALISIS] Falla la consulta al servicio de stock.', '[ESCALADO] Escalado a desarrollo en SISUPAC-9001.']);
  assert.deepEqual(pendiente.history.map(({ from, to }) => [from.status, to.status]), [['Assigned', 'In Progress'], ['In Progress', 'Pending']]);
});

test('del Remedy falso, relacionar una como hija de otra y leer al momento sus relaciones, sus incidencias y las resueltas', async (t) => {
  const { remedy } = await remedyDePrueba(t);
  const enRemedy = escrituraEnRemedy(remedy, { caducar: () => {} });
  assert.equal(await enRemedy.relacionar('INC000000900003', 'INC000000900001'), true);
  const lectura = lecturaDeRemedy(remedy, () => new Date('2026-12-05T10:00:00Z').getTime());
  assert.deepEqual([...await lectura.relaciones(['INC000000900001', 'INC000000900003'])], [['INC000000900001', { parent: '', children: ['INC000000900003'] }], ['INC000000900003', { parent: 'INC000000900001', children: [] }]]);
  assert.deepEqual([...(await lectura.incidencias(['INC000000900003'])).values()].map(({ id, parent }) => [id, parent]), [['INC000000900003', 'INC000000900001']]);
  assert.deepEqual((await lectura.resueltas(7)).map(({ id, status }) => [id, status]), [['INC000000900005', 'RESOLVED']]);
});
