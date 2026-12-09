import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANTECEDENTES, RECURRENCIA } from '../constantes-relaciones.js';
import { exigirLaRecurrencia, issueMiaConNotas, loQueSigue, losDelGrupo, planDeRelacionar, relacionarEnRemedy } from '../relaciones.js';
import { fotoEnMemoria, lecturaFalsa, plataformaFalsa } from './ayudantes.js';
import { DE_RELACIONES, ESTA, NOTA_NUEVA, QUIEN } from './constantes.js';

const de = (id, cambios = {}) => ({ ...DE_RELACIONES, id, text: id, ...cambios });
const MIA = [{ issue_id: 'INC5', user_id: QUIEN.user.id }];
const NOTA_DE_SIA = { tag: 'RECURRENCIA', body: 'Sin recurrencia', visibility: 'internal', author_name: 'Ana', created_at: '2026-12-03T10:00:00Z', edited_at: null };
const piezas = ({ issues = [ESTA, de('INC1'), de('INC2', { priority: 'LOW' })], notas = [], lectura = lecturaFalsa(), relacionar = async () => true, anotar = async () => true } = {}) => {
  const escritas = [];
  return {
    escritas,
    foto: fotoEnMemoria(issues),
    platform: plataformaFalsa({ platform_issue_claims: MIA, platform_issue_notes: notas, platform_add_issue_note: NOTA_NUEVA }),
    lectura,
    enRemedy: {
      relacionar: async (hija, padre) => { escritas.push([hija, padre]); return relacionar(hija, padre); },
      anotar: async (id, valores) => { escritas.push([id, valores]); return anotar(); },
    },
  };
};
const fallo = (promesa) => promesa.then(() => 'sin fallo', ({ status, message }) => [status, message]);

test('una issue mía, con sus notas de SIA; la de otro, no', async () => {
  const p = piezas({ notas: [NOTA_DE_SIA] });
  const issue = await issueMiaConNotas(p, QUIEN, 'INC5', 'relacionar');
  assert.deepEqual([issue.id, issue.worklog.map((n) => n.text)], ['INC5', ['[RECURRENCIA] Sin recurrencia']]);
  assert.deepEqual(await fallo(issueMiaConNotas(p, QUIEN, 'INC1', 'relacionar')), [403, 'Solo puedes relacionar tus incidencias.']);
});

test('los antecedentes, después de la recurrencia', () => {
  assert.throws(() => exigirLaRecurrencia(ESTA), { status: 409, message: 'Primero, la recurrencia: relaciónala o marca «Sin recurrencia».' });
  assert.equal(exigirLaRecurrencia({ ...ESTA, parent: 'INC1' }), undefined);
});

test('los antecedentes de su grupo en Remedy: las del grupo resueltas o cerradas, sin ella', async () => {
  const hechas = [de('INC1', { status: 'RESOLVED' }), de('INC2', { status: 'CLOSED' }), de('INC3'), de('INC5', { status: 'RESOLVED' })];
  const hija = lecturaFalsa({ relaciones: { INC5: { parent: 'INC1' }, INC1: { children: ['INC5', 'INC2', 'INC3'] } }, incidencias: hechas });
  const { root, found } = await losDelGrupo(hija, 'INC5');
  assert.deepEqual([root, found.map((i) => i.id), hija.pedidas], ['INC1', ['INC1', 'INC2'], [['relaciones', ['INC5']], ['relaciones', ['INC1']], ['incidencias', ['INC1', 'INC2', 'INC3']]]]);
  const padre = lecturaFalsa({ relaciones: { INC5: { children: ['INC2', 'INC3'] } }, incidencias: hechas });
  assert.deepEqual([(await losDelGrupo(padre, 'INC5')).found.map((i) => i.id), padre.pedidas.length], [['INC2'], 2]);
  assert.deepEqual([await losDelGrupo(lecturaFalsa(), 'INC5'), await losDelGrupo(lecturaFalsa({ relaciones: null }), 'INC5')], [{ root: '', found: [] }, { root: '', found: [] }]);
});

test('después de la recurrencia: nada si ya están los antecedentes; registrar los de su grupo o buscarlos', async () => {
  const conAntecedentes = { ...ESTA, worklog: [{ at: '2026-12-03 10:00', who: 'Ana', text: '[ANTECEDENTES] Ninguno' }] };
  const conGrupo = lecturaFalsa({ relaciones: { INC5: { parent: 'INC1' }, INC1: { children: ['INC5'] } }, incidencias: [de('INC1', { status: 'RESOLVED' })] });
  assert.deepEqual([await loQueSigue(conGrupo, conAntecedentes), await loQueSigue(conGrupo, ESTA), await loQueSigue(lecturaFalsa(), ESTA)], [null, 'register', 'search']);
});

test('el plan: hay que elegir entre 1 y 20, solo textos, y la issue tiene que ser mía', async () => {
  const p = piezas();
  for (const to of [undefined, [], 'INC1', [1], Array.from({ length: 21 }, (_, n) => `INC${n}`)]) {
    assert.deepEqual(await fallo(planDeRelacionar(p, QUIEN, 'INC5', { to }, RECURRENCIA)), [400, 'Elige entre 1 y 20 incidencias para relacionar.'], String(to));
  }
  assert.deepEqual(await fallo(planDeRelacionar(p, QUIEN, 'INC1', { to: ['INC2'] }, RECURRENCIA)), [403, 'Solo puedes relacionar tus incidencias.']);
});

test('el plan de recurrencia: las elegidas de la foto, con sus relaciones de Remedy ahora', async () => {
  const lectura = lecturaFalsa({ relaciones: { INC1: { children: ['INC7'] } } });
  const plan = await planDeRelacionar(piezas({ lectura }), QUIEN, 'INC5', { to: ['INC1', 'INC1', 'INC5'] }, RECURRENCIA);
  assert.deepEqual([plan.kind, plan.parent, plan.links, plan.note], ['join', 'INC1', [['INC5', 'INC1']], 'Recurrencia: se une al grupo de INC1.']);
  assert.deepEqual(plan.members.map((m) => [m.id, m.centerName, m.parent, m.children, m.notes]), [['INC5', 'BR', '', [], undefined], ['INC1', 'BR', '', ['INC7'], undefined]]);
  assert.deepEqual(lectura.pedidas, [['relaciones', ['INC5', 'INC1']]]);
  const nuevo = await planDeRelacionar(piezas(), QUIEN, 'INC5', { to: ['INC2'], parent: 'INC2' }, RECURRENCIA);
  const otraPadre = await planDeRelacionar(piezas(), QUIEN, 'INC5', { to: ['INC2'], parent: 7 }, RECURRENCIA);
  assert.deepEqual([nuevo.kind, nuevo.parent, otraPadre.parent], ['new', 'INC2', 'INC5']);
  const sinNombre = await planDeRelacionar(piezas({ issues: [ESTA, de('INC3', { center: '999', categorization: { product: ['', '', ''] } })] }), QUIEN, 'INC5', { to: ['INC3'] }, RECURRENCIA);
  assert.equal(sinNombre.members[1].centerName, '', 'un centro sin nombre');
});

test('el plan de recurrencia no se hace: ya no están, consigo misma, sin Remedy o si Remedy no lo deja', async () => {
  const plan = (cuerpo, opciones) => fallo(planDeRelacionar(piezas(opciones), QUIEN, 'INC5', cuerpo, RECURRENCIA));
  assert.deepEqual(await plan({ to: ['INC1', 'INC8', 'INC9'] }), [409, 'Ya no están en la foto: INC8, INC9.']);
  assert.deepEqual(await plan({ to: ['INC5'] }), [400, 'Una incidencia no se relaciona consigo misma.']);
  assert.deepEqual(await plan({ to: ['INC1'] }, { lectura: lecturaFalsa({ relaciones: null }) }), [409, 'Las relaciones van en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.']);
  assert.deepEqual(await plan({ to: ['INC1'] }, { lectura: lecturaFalsa({ relaciones: { INC5: { parent: 'INC8' }, INC1: { parent: 'INC9' } } }) }),
    [409, 'Son de grupos distintos (los de INC8 y INC9): Remedy no deja que una padre sea hija de otra. Relaciona con un solo grupo.']);
  assert.deepEqual(await plan({ to: ['INC1'], parent: 'INC8' }), [409, 'INC8 no es de este grupo.']);
});

test('el plan de antecedentes: después de la recurrencia, entre las resueltas del periodo, con su nota', async () => {
  const resuelta = de('INC4', { status: 'RESOLVED', resolved: '2026-11-20 10:00', center: '100999', categorization: { product: ['AYS PL', '', ''] } });
  const lectura = lecturaFalsa({ resueltas: [resuelta] });
  const p = piezas({ lectura, notas: [NOTA_DE_SIA] });
  const plan = await planDeRelacionar(p, QUIEN, 'INC5', { to: ['INC4'], days: '30' }, ANTECEDENTES);
  assert.deepEqual([plan.kind, plan.note, plan.members[1].centerName, lectura.pedidas[0]], ['new', 'Antecedentes: INC4 (resuelta el 20/11/2026). Relacionados en Remedy en un grupo nuevo, con INC4 de padre.', 'PL', ['resueltas', 30]]);
  assert.deepEqual(await fallo(planDeRelacionar(p, QUIEN, 'INC5', { to: ['INC1'] }, ANTECEDENTES)), [409, 'Ya no están entre las resueltas del periodo: INC1.']);
  assert.deepEqual(await fallo(planDeRelacionar(piezas({ notas: [NOTA_DE_SIA], lectura: lecturaFalsa({ relaciones: null }) }), QUIEN, 'INC5', { to: ['INC4'] }, ANTECEDENTES)),
    [409, 'Las relaciones van en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.']);
  assert.deepEqual(await fallo(planDeRelacionar(piezas({ lectura }), QUIEN, 'INC5', { to: ['INC4'] }, ANTECEDENTES)), [409, 'Primero, la recurrencia: relaciónala o marca «Sin recurrencia».']);
  assert.deepEqual(lectura.pedidas.map(([que]) => que), ['resueltas', 'relaciones', 'resueltas'], 'sin la recurrencia, ni se buscan');
});

test('relacionar: cada hija con su padre en Remedy, por orden, y la nota del paso', async () => {
  const p = piezas();
  const { issue, hecho } = await relacionarEnRemedy(p, QUIEN, 'INC5', { to: ['INC1', 'INC2'] }, RECURRENCIA);
  const nota = 'Recurrencia: grupo nuevo de 3 incidencias. La padre es INC1; sus hijas, INC5, INC2.';
  assert.deepEqual([issue.id, hecho], ['INC5', { ok: true, kind: 'new', parent: 'INC1', links: [['INC5', 'INC1'], ['INC2', 'INC1']] }]);
  assert.deepEqual(p.escritas, [['INC5', 'INC1'], ['INC2', 'INC1'], ['INC5', { 'Detailed Description': `[RECURRENCIA] ${nota}`, 'View Access': 'Internal' }]]);
  assert.deepEqual(p.platform.llamadas.at(-1), ['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC5', p_body: nota, p_visibility: 'internal', p_tag: 'RECURRENCIA' }]);
});

test('relacionar: si Remedy rechaza una a medias, se dice cuáles quedaron; sin Remedy al escribir, que se configure', async () => {
  const rechazo = (hija) => (hija === 'INC2' ? Promise.reject(Object.assign(new Error('BAD_VALUE'), { status: 400 })) : true);
  assert.deepEqual(await fallo(relacionarEnRemedy(piezas({ relacionar: rechazo }), QUIEN, 'INC5', { to: ['INC1', 'INC2'] }, RECURRENCIA)), [400, 'Relacionadas: INC5. No se pudo relacionar INC2 con INC1: BAD_VALUE']);
  assert.deepEqual(await fallo(relacionarEnRemedy(piezas({ relacionar: () => Promise.reject(new Error('caído')) }), QUIEN, 'INC5', { to: ['INC1'] }, RECURRENCIA)), [503, 'No se pudo relacionar INC5 con INC1: caído']);
  assert.deepEqual(await fallo(relacionarEnRemedy(piezas({ relacionar: async () => false }), QUIEN, 'INC5', { to: ['INC1'] }, RECURRENCIA)), [409, 'Las relaciones van en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.']);
});

test('relacionar: si la nota no llega a Remedy, queda en SIA y se avisa', async () => {
  const { hecho } = await relacionarEnRemedy(piezas({ anotar: () => Promise.reject(new Error('no')) }), QUIEN, 'INC5', { to: ['INC1'] }, RECURRENCIA);
  assert.equal(hecho.warning, 'Nota guardada en SIA, pero no en Remedy: no');
});
