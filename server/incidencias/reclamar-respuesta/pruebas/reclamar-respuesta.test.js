import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoEnMemoria, issue, jiraFalso, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { reclamarRespuesta } from '../ayudantes.js';

const RECLAMAR = { note: ' Reclamado a Proveedor: ¿cómo va? ', message: ' ¿Hay novedades? ' };
const PENDIENTE = issue('INC1', { status: 'PENDING', vendorTicket: 'ITD: ERA-1' });
const piezas = (issues = [PENDIENTE], cambios = {}) => ({
  foto: fotoEnMemoria(issues), platform: plataformaFalsa({ platform_add_issue_note: NOTA_NUEVA }),
  enRemedy: { anotar: async () => true }, jira: jiraFalso(), jiraComenta: () => true, ...cambios,
});

test('la nota interna de la reclamación (en SIA y en Remedy) y la reclamación como comentario en su Jira', async () => {
  const p = piezas();
  assert.deepEqual(await reclamarRespuesta(p, QUIEN, 'INC1', RECLAMAR), { id: NOTA_NUEVA, remedy: true, jira: 'commented', key: 'ERA-1' });
  assert.deepEqual(p.platform.llamadas[0][2], { p_issue: 'INC1', p_body: 'Reclamado a Proveedor: ¿cómo va?', p_visibility: 'internal', p_tag: null });
  assert.deepEqual(p.jira.hechas, [['comentar', 'ERA-1', 'Reclamación de soporte por INC1:\n\n¿Hay novedades?']]);
});

test('sin Jira en su número de proveedor, sin comentar en Jira o sin Jira configurado: solo la nota', async () => {
  assert.deepEqual(await reclamarRespuesta(piezas([{ ...PENDIENTE, vendorTicket: 'llamado' }]), QUIEN, 'INC1', RECLAMAR), { id: NOTA_NUEVA, remedy: true, jira: 'skipped' });
  assert.equal((await reclamarRespuesta(piezas(undefined, { jiraComenta: () => false }), QUIEN, 'INC1', RECLAMAR)).jira, 'skipped');
  assert.equal((await reclamarRespuesta(piezas(undefined, { jira: jiraFalso({ listo: false }) }), QUIEN, 'INC1', RECLAMAR)).jira, 'skipped');
});

test('si Remedy o el Jira fallan, se dice y lo anotado se queda', async () => {
  const p = piezas(undefined, { enRemedy: { anotar: async () => { throw new Error('caído'); } }, jira: jiraFalso({ fallaAlComentar: new Error('no') }) });
  assert.deepEqual(await reclamarRespuesta(p, QUIEN, 'INC1', RECLAMAR), {
    id: NOTA_NUEVA, remedy: false, jira: 'skipped', key: 'ERA-1', warning: 'Nota guardada en SIA, pero no en Remedy: caído Reclamación anotada, pero no se pudo comentar en ERA-1: no',
  });
});

test('no se reclama: sin qué (o demasiado largo), una que no está en la foto o que no está pendiente', async () => {
  for (const malo of [null, {}, { note: 'x' }, { note: ' ', message: 'x' }, { note: 'x', message: 'y'.repeat(20_001) }, { note: 7, message: 'x' }]) {
    await assert.rejects(reclamarRespuesta(piezas(), QUIEN, 'INC1', malo), (e) => e.status === 400 && e.message === 'Escribe qué le reclamas.');
  }
  await assert.rejects(reclamarRespuesta(piezas([]), QUIEN, 'INC1', RECLAMAR), (e) => e.status === 404);
  await assert.rejects(reclamarRespuesta(piezas([{ ...PENDIENTE, status: 'IN_PROGRESS' }]), QUIEN, 'INC1', RECLAMAR), (e) => e.status === 409 && e.message === 'Solo se reclama respuesta en una incidencia pendiente.');
});
