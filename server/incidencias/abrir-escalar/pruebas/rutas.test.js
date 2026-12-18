import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { rutaAbrirEscalar } from '../rutas.js';
import { HASTA_EL_ANALISIS, NOTAS_EN_SIA, SOLO_LA_INICIAL } from './constantes.js';

test('al abrir Escalar: las notas que pide y mi borrador', async (t) => {
  const borradores = borradoresEn(t);
  borradores.prepare("INSERT INTO escalate_drafts (user_id, issue_id, at, fields) VALUES (?, 'INC1', 'ayer', ?), ('otra', 'INC1', 'hoy', '{}')").run(ANA.id, JSON.stringify({ mode: 'link', step: 2 }));
  const url = await servirComo(t, rutaAbrirEscalar({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', status: 'RESOLVED', worklog: HASTA_EL_ANALISIS })]), platform: plataformaFalsa({ platform_issue_notes: [], platform_issue_claims: [] }), borradores }));
  const { status, body } = await pedir(`${url}/INC1/escalate`, 'GET');
  assert.deepEqual([status, body.check.missing, body.draft], [200, [], { at: 'ayer', mode: 'link', step: 2 }]);
});

for (const [caso, borradores] of [['sin borrador', true], ['sin BBDD de borradores', false]]) {
  test(`${caso}, Escalar se abre sin él`, async (t) => {
    const url = await servirComo(t, rutaAbrirEscalar({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_notes: [], platform_issue_claims: [] }), borradores: borradores ? borradoresEn(t) : null }));
    assert.equal((await pedir(`${url}/INC1/escalate`, 'GET')).body.draft, null);
  });
}

for (const [caso, ruta, issues, respuesta] of [
  ['una que no es una issue', 'x', [], { status: 404, body: { error: 'No existe.' } }],
  ['la de otra persona', 'INC1', [issue('INC1')], { status: 403, body: { error: 'Solo puedes escalar tus incidencias.' } }],
  ['una que ya espera a un tercero', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', status: 'PENDING' })], { status: 409, body: { error: 'Esta issue ya espera a un tercero o está cerrada.' } }],
]) {
  test(`${caso}: no se abre`, async (t) => {
    const url = await servirComo(t, rutaAbrirEscalar({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_notes: [], platform_issue_claims: [] }), borradores: null }));
    assert.deepEqual(await pedir(`${url}/${ruta}/escalate`, 'GET'), respuesta);
  });
}

test('las notas del método guardadas en SIA cuentan como las de Remedy', async (t) => {
  const platform = plataformaFalsa({ platform_issue_notes: NOTAS_EN_SIA, platform_issue_claims: [] });
  const url = await servirComo(t, rutaAbrirEscalar({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: SOLO_LA_INICIAL })]), platform, borradores: null }));
  const { body } = await pedir(`${url}/INC1/escalate`, 'GET');
  assert.deepEqual([body.check.missing, body.check.background, platform.llamadas.find(([, funcion]) => funcion === 'platform_issue_notes')[2]], [[], { at: '2026-10-28 12:01', who: 'Ana López', text: 'Sin antecedentes.' }, { p_issue: 'INC1' }]);
});
