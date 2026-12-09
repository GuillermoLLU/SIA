import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  avisoAlCentro, comentarioDeCierre, comentarioParaJira, conLineaDeJira, conPrefijo, diagnosticoDelJira, escaladosDelGrupo, esFinal, lineaDeJira, lleva,
  notaDeNuevoEscalado, notaDeVincular, numeroDeProveedorCon, textoDeFinal, ticketDe, transicionDeReabrir, valoresDeEscalar, valoresDeN3, valoresDeVincular,
} from '../ayudantes-escalados.js';

const ES = 'Buenos días, la PDA no conecta';
const EN = 'Hello, the PDA is not working';

test('esFinal: terminado, con fecha de resolución o descartado; vivo si no; sin detalle, no', () => {
  assert.equal(esFinal({ done: true, resolved: '', status: 'Cerrado' }), true);
  assert.equal(esFinal({ done: false, resolved: '2026-12-01 10:00:00', status: 'En curso' }), true);
  assert.equal(esFinal({ done: false, resolved: '', status: 'Descartado' }), true);
  assert.equal(esFinal({ done: false, resolved: '', status: 'En curso' }), false);
  assert.equal(esFinal(null), false);
  assert.match(textoDeFinal('ERA-1', 'Cerrado'), /^ERA-1 está en un estado final \(Cerrado\): solo se vincula a un escalado vivo/);
  assert.match(textoDeFinal('ERA-1', ''), /\(cerrado\)/);
});

test('escaladosDelGrupo: los Jira de las demás del grupo, sin repetir, con quién los lleva y si ya lo lleva ella', () => {
  const issue = { id: 'INC1', vendorTicket: 'ERA-2' };
  const miembros = [issue, { id: 'INC2', status: 'PENDING', vendorTicket: 'ITD: ERA-1; ERA-2' }, { id: 'INC3', status: 'RESOLVED', vendorTicket: 'ERA-1' }, { id: 'INC4', status: 'ASSIGNED', vendorTicket: '' }];
  assert.deepEqual(escaladosDelGrupo(issue, miembros), [
    { key: 'ERA-1', from: [{ id: 'INC2', status: 'PENDING' }, { id: 'INC3', status: 'RESOLVED' }], linked: false },
    { key: 'ERA-2', from: [{ id: 'INC2', status: 'PENDING' }], linked: true },
  ]);
  assert.deepEqual([lleva(issue, 'ERA-2'), lleva(issue, 'ERA-1'), lleva(null, 'ERA-1')], [true, false, false]);
});

test('vincular: la clave delante en el número de proveedor (sola si no cabe) y Pendiente de proveedor; una Resuelta, solo el número', () => {
  assert.equal(numeroDeProveedorCon('', 'ERA-1'), 'ERA-1');
  assert.equal(numeroDeProveedorCon(null, 'ERA-1'), 'ERA-1');
  assert.equal(numeroDeProveedorCon(' llamado ', 'ERA-1'), 'ERA-1; llamado');
  assert.equal(numeroDeProveedorCon('x'.repeat(43), 'ERA-1'), `ERA-1; ${'x'.repeat(43)}`, 'justo 50');
  assert.equal(numeroDeProveedorCon('x'.repeat(44), 'ERA-1'), 'ERA-1', 'no cabe');
  assert.deepEqual(valoresDeVincular({ vendorTicket: '', status: 'IN_PROGRESS' }, 'ERA-1'), { 'Vendor Ticket Number': 'ERA-1', Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' });
  assert.deepEqual(valoresDeVincular({ vendorTicket: 'X', status: 'RESOLVED' }, 'ERA-1'), { 'Vendor Ticket Number': 'ERA-1; X' });
  assert.deepEqual(valoresDeEscalar({ status: 'ASSIGNED' }), { Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' });
  assert.equal(valoresDeEscalar({ status: 'RESOLVED' }), null);
});

test('ticketDe: uno solo, de Jira o de Remedy, sin prefijos; si no, null', () => {
  assert.deepEqual(ticketDe(' itd: era-12 '), { key: 'ERA-12', jira: true });
  assert.deepEqual(ticketDe('INC000012345678'), { key: 'INC000012345678', jira: false });
  assert.deepEqual([ticketDe('ERA-1; ERA-2'), ticketDe(''), ticketDe('hola'), ticketDe(null), ticketDe('INC1')], [null, null, null, null, null]);
  assert.equal(ticketDe('ERA-ITD: 12'), null, 'quitar el prefijo no pega dos trozos');
});

test('las notas: la de vincular (con lo que tenía si no cabe) y la de nuevo escalado; el comentario para el Jira', () => {
  assert.equal(notaDeVincular({ key: 'ERA-1', from: [{ id: 'INC2' }] }), 'Vinculada al escalado ERA-1, el de su grupo de recurrencia (lo lleva INC2): no se vuelve a escalar.');
  assert.equal(notaDeVincular({ key: 'ERA-1', from: [{ id: 'INC2' }, { id: 'INC3' }] }, 'corto'), 'Vinculada al escalado ERA-1, el de su grupo de recurrencia (lo llevan INC2, INC3): no se vuelve a escalar.');
  assert.match(notaDeVincular({ key: 'ERA-1', from: [{ id: 'INC2' }] }, 'x'.repeat(44)), / Número de proveedor anterior: x{44}\.$/);
  const f = { target: '', dest: 'sisupac', destOther: '', jiraPriority: ' Alta ', reason: ' Falla el stock. ' };
  assert.equal(notaDeNuevoEscalado(f), 'Escalada a sisupac (prioridad del Jira: Alta). Falla el stock.');
  assert.equal(notaDeNuevoEscalado({ ...f, target: 'SISUPAC · SISU', jiraPriority: '' }), 'Escalada a SISUPAC · SISU. Falla el stock.');
  assert.equal(notaDeNuevoEscalado({ ...f, dest: 'other', destOther: ' Otro equipo ' }), 'Escalada a Otro equipo (prioridad del Jira: Alta). Falla el stock.');
  assert.equal(comentarioParaJira({ id: 'INC1', center: '100297', text: 'PDA' }, 'BR'), 'Se vincula INC1 (BR): mismo problema, del mismo grupo de recurrencia en Remedy. PDA');
  assert.equal(comentarioParaJira({ id: 'INC1', center: '100297', text: 'PDA' }), 'Se vincula INC1 (centro 100297): mismo problema, del mismo grupo de recurrencia en Remedy. PDA');
  assert.equal(comentarioParaJira({ id: 'INC1', center: '' }), 'Se vincula INC1: mismo problema, del mismo grupo de recurrencia en Remedy.');
});

test('avisoAlCentro: una carta en el idioma de la apertura, al crear el escalado o al unirla; una Resuelta, ninguno', () => {
  const nuevo = avisoAlCentro({ id: 'INC1', status: 'IN_PROGRESS', notes: ES }, { como: 'nuevo', a: 'SISUPAC' });
  assert.match(nuevo, /^Hola,\n\nHemos trasladado la incidencia INC1 al equipo responsable \(SISUPAC\) para que la revise\./);
  assert.match(nuevo, /Equipo de soporte$/);
  assert.match(avisoAlCentro({ id: 'INC1', status: 'ASSIGNED', notes: ES }, { como: 'nuevo' }), /responsable para que la revise/);
  const actualizar = avisoAlCentro({ id: 'INC1', status: 'ASSIGNED', notes: EN }, { como: 'actualizar', clave: 'ERA-1' });
  assert.match(actualizar, /^Hello,\n\nIncident INC1 is the same problem that the responsible team is already looking into \(reference ERA-1\)\./);
  assert.match(avisoAlCentro({ id: 'INC1', status: 'ASSIGNED', notes: EN }, { como: 'actualizar' }), /looking into\. We have linked/);
  assert.match(avisoAlCentro({ id: 'INC1', status: 'ASSIGNED', notes: EN }, { como: 'nuevo', a: 'ERA' }), /responsible team \(ERA\) for review/);
  assert.match(avisoAlCentro({ id: 'INC1', status: 'ASSIGNED', notes: EN }, { como: 'nuevo' }), /responsible team for review/);
  assert.match(avisoAlCentro({ id: 'INC1', status: 'ASSIGNED', notes: ES }, { como: 'actualizar', clave: 'ERA-1' }), /\(referencia ERA-1\)\. La hemos unido/);
  assert.match(avisoAlCentro({ id: 'INC1', status: 'ASSIGNED', notes: ES }, { como: 'actualizar' }), /equipo responsable\. La hemos unido/);
  assert.equal(avisoAlCentro({ id: 'INC1', status: 'RESOLVED', notes: ES }, { como: 'nuevo' }), null);
});

test('la línea de Jira en [ANTECEDENTES]: los parecidos sin repetir o ninguno; cambia la que ya tenía', () => {
  assert.equal(lineaDeJira(''), 'Antecedentes en Jira (al escalar): ningún escalado del mismo problema.');
  assert.equal(lineaDeJira(null), lineaDeJira(''));
  assert.equal(lineaDeJira(' ERA-1 , ERA-1'), 'Antecedentes en Jira (al escalar): un escalado parecido (ERA-1), ninguno del mismo problema: se crea uno nuevo.');
  assert.equal(lineaDeJira('ERA-1,ERA-2'), 'Antecedentes en Jira (al escalar): 2 escalados parecidos (ERA-1, ERA-2), ninguno del mismo problema: se crea uno nuevo.');
  assert.equal(conLineaDeJira('Sin antecedentes.\nAntecedentes en Jira (al escalar): vieja', 'L'), 'Sin antecedentes.\nL');
  assert.equal(conLineaDeJira('', 'L'), 'L');
  assert.equal(conLineaDeJira(null, 'L'), 'L');
});

test('valoresDeN3: a un N3, la etiqueta ITD y bug del sistema con GESTION; una petición, solo la etiqueta; otro nivel, nada', () => {
  assert.deepEqual(valoresDeN3(' N3 ', false, 'PRIO'), { TAGS: 'PRIO;ITD', 'Categorization Tier 3': 'BUG DEL SISTEMA', 'Product Name': 'GESTION' });
  assert.deepEqual(valoresDeN3('N3', true, ''), { TAGS: 'ITD' });
  assert.deepEqual([valoresDeN3('N2', false, ''), valoresDeN3(undefined, false, '')], [null, null]);
});

test('reabrir: «Reabrir»; si no, a uno abierto de los de siempre; si no, por hacer; si no, en curso; si no, null', () => {
  const t = (name, toName, category) => ({ id: name, name, to: { name: toName, category } });
  assert.equal(transicionDeReabrir([t('Volver', 'Abierto', 'new'), t('Reopen issue', 'Revisión', 'indeterminate')]).id, 'Reopen issue', 'por su nombre, antes que a un abierto');
  assert.equal(transicionDeReabrir([t('A', 'Nuevo', 'new'), t('B', 'Backlog', 'new')]).id, 'B');
  assert.equal(transicionDeReabrir([t('A', 'Nuevo', 'new'), t('C', 'En curso', 'indeterminate')]).id, 'A');
  assert.equal(transicionDeReabrir([t('C', 'En curso', 'indeterminate'), t('D', 'Hecho', 'done')]).id, 'C');
  assert.equal(transicionDeReabrir([t('D', 'Hecho', 'done')]), null);
});

test('el diagnóstico: el comentario de cierre (el último) con su prefijo, que se pone si no lo lleva', () => {
  const jira = { key: 'ERA-1', comments: [{ text: 'Corregido en la 3.2' }, { text: 'Mirando' }] };
  assert.deepEqual(comentarioDeCierre(jira), { text: 'Corregido en la 3.2' });
  assert.deepEqual([comentarioDeCierre({ comments: [] }), comentarioDeCierre(null)], [null, null]);
  assert.equal(diagnosticoDelJira(jira), 'Diagnóstico del escalado de ERA-1: Corregido en la 3.2');
  assert.equal(diagnosticoDelJira({ key: 'ERA-1', comments: [] }, 'ERA-9'), 'Diagnóstico del escalado de ERA-9: ');
  assert.equal(diagnosticoDelJira(null), '');
  assert.equal(conPrefijo('ERA-1', ' Hecho '), 'Diagnóstico del escalado de ERA-1: Hecho');
  assert.equal(conPrefijo('ERA-1', 'diagnóstico del escalado de ERA-1: Hecho'), 'diagnóstico del escalado de ERA-1: Hecho');
  assert.equal(conPrefijo('ERA-1', null), 'Diagnóstico del escalado de ERA-1: ');
});
