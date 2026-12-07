import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conLasDelEquipo, conSusNotas } from '../notas-del-equipo.js';
import { issue, plataformaFalsa } from './ayudantes.js';
import { QUIEN } from './constantes.js';

const local = (minuto) => new Date(minuto.replace(' ', 'T')).toISOString();
const DE_REMEDY = [{ at: '2026-10-28 10:00', who: 'ANA', text: '[SITUACION INICIAL] No sale' }, { at: '2026-10-28 10:30', who: 'ANA', text: '[ANALISIS] Mirado' }];
const nota = (cambios) => ({ tag: 'RECURRENCIA', body: 'Ninguna', visibility: 'internal', author_name: 'Luis Pérez', created_at: local('2026-10-28 10:10'), edited_at: null, ...cambios });

test('las notas de SIA con etiqueta, internas o públicas, van entre las de Remedy por su minuto local, con su autor', () => assert.deepEqual(
  conLasDelEquipo(issue('INC1', { worklog: DE_REMEDY }), [nota(), nota({ tag: 'DIAGNOSTICO', body: 'Causa', visibility: 'public', created_at: local('2026-10-28 09:00'), edited_at: local('2026-10-28 11:00') })]).worklog,
  [DE_REMEDY[0], { at: '2026-10-28 10:10', who: 'Luis Pérez', text: '[RECURRENCIA] Ninguna' }, DE_REMEDY[1], { at: '2026-10-28 11:00', who: 'Luis Pérez', text: '[DIAGNOSTICO] Causa' }],
));

test('las privadas y las que no llevan etiqueta no cuentan: la issue queda tal cual', () => {
  const tal = issue('INC1', { worklog: DE_REMEDY });
  assert.equal(conLasDelEquipo(tal, [nota({ visibility: 'private' }), nota({ tag: null }), nota({ tag: '' })]), tal);
});

test('con las notas de la base de esa issue, con el JWT de quien llama', async () => {
  const platform = plataformaFalsa({ platform_issue_notes: [nota()] });
  const conNotas = await conSusNotas({ platform }, QUIEN, issue('INC7'));
  assert.deepEqual([conNotas.worklog.map(({ text }) => text), platform.llamadas], [['[RECURRENCIA] Ninguna'], [['jwt-de-ana', 'platform_issue_notes', { p_issue: 'INC7' }]]]);
});
