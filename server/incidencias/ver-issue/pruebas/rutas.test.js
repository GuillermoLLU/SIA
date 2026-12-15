import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { TABLA_DE_CIERRES } from '../constantes.js';
import { rutaVerIssue } from '../rutas.js';
import { MOVIMIENTOS, NOTAS } from './constantes.js';

test('una issue entera: quién la tiene, las de su centro y su seguimiento en SIA', async (t) => {
  const foto = fotoCon(t, [issue('INC1'), issue('INC2'), issue('INC3', { center: '999' })]);
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: LUIS.id, user_name: LUIS.name, claimed_at: '2026-10-06T08:00:00Z' }], platform_issue_events: MOVIMIENTOS, platform_issue_notes: NOTAS });
  const url = await servirComo(t, rutaVerIssue({ foto, platform }));
  const { status, body } = await pedir(`${url}/INC1`, 'GET');
  assert.deepEqual([status, body.issue.notes, body.issue.claimedBy, body.sameCenter.map(({ id, notes }) => [id, notes]), body.timeline.map(({ type }) => type)], [200, 'No va', { id: LUIS.id, name: LUIS.name, at: '2026-10-06T08:00:00Z' }, [['INC2', undefined]], ['claimed', 'transferred', 'note', 'released']]);
  assert.deepEqual(platform.llamadas.map(([jwt, funcion, argumentos]) => [jwt, funcion, argumentos]), [['jwt-de-ana', 'platform_issue_claims', undefined], ['jwt-de-ana', 'platform_issue_events', { p_issue: 'INC1' }], ['jwt-de-ana', 'platform_issue_notes', { p_issue: 'INC1' }]]);
});

for (const [caso, ruta, respuesta] of [['una que no es una issue', '/abc', { status: 404, body: { error: 'No existe.' } }], ['una que ya no está en la foto', '/INC9', { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }]]) {
  test(`${caso} no se busca en la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaVerIssue({ foto: fotoCon(t, [issue('INC1')]), platform }));
    assert.deepEqual([await pedir(`${url}${ruta}`, 'GET'), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaVerIssue({ foto: fotoCon(t, [issue('INC1')]), platform: plataformaFalsa({ platform_issue_claims: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })), platform_issue_events: [], platform_issue_notes: [] }) }));
  assert.deepEqual(await pedir(`${url}/INC1`, 'GET'), { status: 503, body: { error: 'Sin conexión.' } });
});

test('con la categoría confirmada al resolver en SIA, la issue la trae con cuándo; sin ella o sin BBDD de borradores, nada', async (t) => {
  const borradores = borradoresEn(t);
  borradores.exec(TABLA_DE_CIERRES);
  borradores.prepare("INSERT INTO resolved_categories (issue_id, category, user_id, at) VALUES ('INC1', 'BBDD', 'u', '2026-12-15T10:00:00.000Z')").run();
  const piezas = { foto: fotoCon(t, [issue('INC1'), issue('INC2')]), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_events: [], platform_issue_notes: [] }) };
  const url = await servirComo(t, rutaVerIssue({ ...piezas, borradores }));
  const sinBBDD = await servirComo(t, rutaVerIssue({ ...piezas, borradores: null }));
  assert.deepEqual([(await pedir(`${url}/INC1`, 'GET')).body.issue.closing, (await pedir(`${url}/INC2`, 'GET')).body.issue.closing, (await pedir(`${sinBBDD}/INC1`, 'GET')).body.issue.closing], [{ category: 'BBDD', at: '2026-12-15T10:00:00.000Z' }, null, null]);
});
