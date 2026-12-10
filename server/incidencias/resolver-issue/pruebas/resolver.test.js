import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../compartido/pruebas/constantes.js';
import { resolverIssue } from '../ayudantes-resolver.js';
import { COMPLETO, METODO } from './constantes.js';

// todo de mentira y apuntando lo que se hace: la foto, la base, Remedy y la BBDD de borradores
const piezas = ({ issues = [issue('INC1', { assignee: 'Ana López', worklog: METODO })], remedy = true, fallos = {}, estados = new Map() } = {}) => {
  const hecho = [];
  return {
    hecho,
    piezas: {
      foto: { buscar: (id) => issues.find((i) => i.id === id) ?? null, leer: () => ({ issues }) },
      visto: { estados },
      ahora: () => new Date('2026-10-28T12:00:00'),
      platform: { rpc: async (jwt, funcion, argumentos) => { if (funcion === 'platform_add_issue_note') hecho.push(['base', jwt, argumentos]); return []; } },
      enRemedy: {
        cambiar: async (id, valores) => { if (fallos.cambiar) throw fallos.cambiar; hecho.push(['cambiar', id, valores]); return remedy; },
        anotar: async (id, valores) => { if (fallos.anotar) throw fallos.anotar; hecho.push(['anotar', id, valores['Detailed Description']]); return remedy; },
      },
      borradores: { prepare: (sql) => ({ run: (...argumentos) => hecho.push(['borrador', sql.split(' ')[2], ...argumentos]) }) },
    },
  };
};

test('resuelve en Remedy y deja la nota [RESOLUCION] y el mensaje al centro, en SIA y en Remedy, y el borrador deja de hacer falta', async () => {
  const { piezas: p, hecho } = piezas();
  assert.deepEqual(await resolverIssue(p, QUIEN, 'INC1', { ...COMPLETO, message: 'Hola, ya está.' }), { resolved: true });
  assert.deepEqual(hecho, [
    ['cambiar', 'INC1', { Status: 'Resolved', Status_Reason: 'No Further Action Required', Resolution: 'Se relanza' }],
    ['base', 'jwt-de-ana', { p_issue: 'INC1', p_body: 'Se relanza', p_visibility: 'internal', p_tag: 'RESOLUCION' }],
    ['anotar', 'INC1', '[RESOLUCION] Se relanza'],
    ['base', 'jwt-de-ana', { p_issue: 'INC1', p_body: 'Hola, ya está.', p_visibility: 'public', p_tag: null }],
    ['anotar', 'INC1', 'Hola, ya está.'],
    ['borrador', 'resolve_drafts', QUIEN.user.id, 'INC1'],
    ['borrador', 'resolve_draft_images', QUIEN.user.id, 'INC1'],
  ]);
});

test('sin el mensaje, compone la carta con lo escrito; sin Remedy, todo se queda en SIA', async () => {
  const { piezas: p, hecho } = piezas({ remedy: false });
  assert.deepEqual(await resolverIssue(p, QUIEN, 'INC1', COMPLETO), { resolved: false });
  assert.match(hecho[3][2].p_body, /^Hola,\n\nQué ha ocurrido\nSe paró\n[^]*Equipo de soporte$/);
});

test('si Remedy no la resuelve, no se resuelve: ni notas ni se borra el borrador', async () => {
  const { piezas: p, hecho } = piezas({ fallos: { cambiar: Object.assign(new Error('Remedy: falta un campo'), { status: 400 }) } });
  const sinEstado = piezas({ fallos: { cambiar: new Error('se cortó') } });
  await assert.rejects(resolverIssue(p, QUIEN, 'INC1', COMPLETO), { status: 400, message: 'Remedy no la ha resuelto: Remedy: falta un campo' });
  await assert.rejects(resolverIssue(sinEstado.piezas, QUIEN, 'INC1', COMPLETO), { status: 503, message: 'Remedy no la ha resuelto: se cortó' });
  assert.deepEqual([hecho, sinEstado.hecho], [[], []]);
});

test('si Remedy no acepta las notas, quedan en SIA y se avisa, una vez por nota', async () => {
  const { piezas: p, hecho } = piezas({ fallos: { anotar: new Error('no') } });
  assert.deepEqual(await resolverIssue(p, QUIEN, 'INC1', COMPLETO), { resolved: true, warning: 'Nota guardada en SIA, pero no en Remedy: no Nota guardada en SIA, pero no en Remedy: no' });
  assert.deepEqual(hecho.map(([que]) => que), ['cambiar', 'base', 'base', 'borrador', 'borrador']);
});

test('lo demás se comprueba antes: que sea mía y abierta, lo que llega, las notas del método y el mensaje', async () => {
  const { piezas: p, hecho } = piezas({ issues: [issue('INC1', { assignee: 'Ana López', worklog: METODO }), issue('INC2', { assignee: 'Ana López' })] });
  await assert.rejects(resolverIssue(p, QUIEN, 'INC1', { ...COMPLETO, how: '' }), { status: 400, message: 'Falta: ¿Cómo se ha resuelto?' });
  await assert.rejects(resolverIssue(p, QUIEN, 'INC1', { ...COMPLETO, message: 7 }), { status: 400, message: 'El mensaje al centro no es válido.' });
  await assert.rejects(resolverIssue(p, QUIEN, 'INC2', COMPLETO), { status: 409 });
  await assert.rejects(resolverIssue(p, QUIEN, 'INC9', COMPLETO), { status: 404 });
  assert.deepEqual(hecho, []);
});

test('la nota de resolución ya escrita vale si no se escribe otra, también en Remedy', async () => {
  const { piezas: p, hecho } = piezas({ issues: [issue('INC1', { assignee: 'Ana López', worklog: [...METODO, { at: '2026-10-28 11:00', who: 'ANA', text: '[RESOLUCION] Se libera' }] })] });
  await resolverIssue(p, QUIEN, 'INC1', { ...COMPLETO, note: '' });
  assert.deepEqual([hecho[0][2].Resolution, hecho[1][2].p_body], ['Se libera', 'Se libera']);
});

test('con su escalado ya resuelto, las demás que dependen de él, para seguir con el grupo; sin resolver, no', async () => {
  const conEscalado = (id, cambios) => issue(id, { vendorTicket: 'ERA-1', status: 'PENDING', ...cambios });
  const issues = [conEscalado('INC1', { assignee: 'Ana López', worklog: METODO }), conEscalado('INC2', { text: 'Otra' }), issue('INC3')];
  const resuelto = piezas({ issues, estados: new Map([['ERA-1', { state: 'resolved' }]]) });
  assert.deepEqual(await resolverIssue(resuelto.piezas, QUIEN, 'INC1', COMPLETO), { resolved: true, group: { key: 'ERA-1', issues: [{ id: 'INC2', text: 'Otra' }] } });
  const abierto = piezas({ issues, estados: new Map([['ERA-1', { state: 'open' }]]) });
  assert.deepEqual(await resolverIssue(abierto.piezas, QUIEN, 'INC1', COMPLETO), { resolved: true });
});
