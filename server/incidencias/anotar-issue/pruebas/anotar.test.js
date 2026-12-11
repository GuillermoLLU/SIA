import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enRemedyFalso, issue, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../compartido/pruebas/constantes.js';
import { anotarIssue } from '../ayudantes-anotar.js';

// una foto con esas issues, sin fichero
const fotoDe = (...issues) => ({ buscar: (id) => issues.find((una) => una.id === id) ?? null, caducar: () => {} });

const anotar = async (cuerpo, { issues = [issue('INC1')], clave = 'http://remedy · ana', fallos } = {}) => {
  const platform = plataformaFalsa({ platform_add_issue_note: 9 });
  const { remedy, enRemedy } = enRemedyFalso(fotoDe(...issues), clave, fallos);
  const respuesta = await anotarIssue({ foto: fotoDe(...issues), platform, enRemedy }, QUIEN, 'INC1', cuerpo);
  return { respuesta, llamadas: platform.llamadas, escritas: remedy.escritas };
};

test('la interna o pública va a la base y a Remedy, como nota de trabajo con su etiqueta', async () => {
  assert.deepEqual(await anotar({ body: ' Mirado ', tag: 'ANALISIS' }), {
    respuesta: { id: 9, remedy: true },
    llamadas: [['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC1', p_body: 'Mirado', p_visibility: 'internal', p_tag: 'ANALISIS' }]],
    escritas: [['addWorklog', 'INC1', { 'Detailed Description': '[ANALISIS] Mirado', 'View Access': 'Internal' }]],
  });
  assert.deepEqual((await anotar({ body: 'Hola', visibility: 'public' })).escritas, [['addWorklog', 'INC1', { 'Detailed Description': 'Hola', 'View Access': 'Public' }]]);
});

test('la privada, y cualquiera sin Remedy, se queda en SIA', async () => {
  for (const [cuerpo, opciones] of [[{ body: 'Mía', visibility: 'private', tag: 'SITUACION INICIAL' }, {}], [{ body: 'x', tag: 'SITUACION INICIAL' }, { clave: null }]]) {
    const { respuesta, escritas } = await anotar(cuerpo, opciones);
    assert.deepEqual([respuesta, escritas], [{ id: 9, remedy: false }, []]);
  }
});

test('si Remedy no la acepta, queda en SIA y se avisa', async () => assert.deepEqual(
  (await anotar({ body: 'x', tag: 'SITUACION INICIAL' }, { fallos: { addWorklog: new Error('No responde.') } })).respuesta,
  { id: 9, remedy: false, warning: 'Nota guardada en SIA, pero no en Remedy: No responde.' },
));

test('la situación inicial pasa una Asignada a En curso en Remedy; sin responsable, antes a su nombre', async () => {
  for (const [assignee, cambios] of [['Luis Pérez', [{ Status: 'In Progress' }]], ['', [{ Assignee: 'Ana López' }, { Status: 'In Progress' }]]]) {
    const { respuesta, escritas } = await anotar({ body: 'No imprime', tag: 'SITUACION INICIAL' }, { issues: [issue('INC1', { assignee })] });
    assert.deepEqual([respuesta, escritas.slice(1)], [{ id: 9, remedy: true, started: true }, cambios.map((valores) => ['updateIncident', 'INC1', valores])]);
  }
});

test('la situación inicial de una que ya está En curso, o que ya no está en la foto, no cambia nada más', async () => {
  for (const issues of [[issue('INC1', { status: 'IN_PROGRESS' })], []]) {
    const { respuesta, escritas } = await anotar({ body: 'x', tag: 'SITUACION INICIAL' }, { issues });
    assert.deepEqual([respuesta, escritas.length], [{ id: 9, remedy: true }, 1]);
  }
});

test('otra etiqueta no empieza nada', async () => assert.deepEqual((await anotar({ body: 'x', tag: 'ANALISIS' })).escritas.length, 1));

test('si Remedy no la pasa a En curso, la nota queda y se avisa', async () => assert.deepEqual(
  (await anotar({ body: 'x', tag: 'SITUACION INICIAL' }, { fallos: { updateIncident: new Error('Sin permiso.') } })).respuesta,
  { id: 9, remedy: true, started: false, warning: 'Nota guardada, pero Remedy no ha pasado INC1 a En curso: Sin permiso.' },
));

test('una nota que no vale no llega a la base: un 400 con su motivo, con la criticidad de la foto', async () => {
  await assert.rejects(anotar({ body: 'x', tag: 'SERVREST' }), { status: 400, message: 'Las notas de incidente mayor y de servicio restablecido son solo de una incidencia crítica.' });
  await assert.rejects(anotar({ body: '' }), { status: 400, message: 'Escribe la nota.' });
  assert.deepEqual((await anotar({ body: 'x', tag: 'SERVREST' }, { issues: [issue('INC1', { priority: 'CRITICAL' })] })).respuesta, { id: 9, remedy: true });
});
