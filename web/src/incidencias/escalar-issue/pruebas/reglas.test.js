import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anteriorDe, avisoDeLoHecho, avisoDelPaso, comentarioDelFeed, flujoDe, pasoDondeSeguir, siguienteDe, tituloDe, valoresDeInicio } from '../ayudantes-reglas.js';
import { FEED } from '../constantes.js';
import { aviso, falta } from './ayudantes-puras.js';
import { COMENTARIO_DEL_FEED, COMPLETO, CONTEXTO, ENCONTRADOS, EVIDENCIA_BREVE, FALTA_EL_COMENTARIO, FALTA_LA_EVIDENCIA, FALTA_LO_MINIMO, MOTIVO_BREVE, SOLO_INICIAL } from './constantes-puras.js';
import { ANALISIS, BLOQUEADO, COMPROBADO, ESCALADA_A_SISUPAC, GUARDADO, ISSUE, ISSUE_SISU, POR_LA_CAUSA_RAIZ, UNIDA_A_SISUPAC, UNIDA_POR_LA_CAUSA_RAIZ } from './constantes.js';

test('el título de cada paso; un paso que no existe no tiene', () => {
  assert.deepEqual([1, 2, 3, 4, 5, FEED].map((n) => tituloDe(n)), ['Coincidencias', 'A quién', 'Motivo', 'Requisitos', 'Resumen', 'Actualizar escalado']);
  assert.throws(() => tituloDe(0), TypeError);
  assert.throws(() => tituloDe(7), TypeError);
});

test('dos flujos: unir y actualizar el escalado, o uno nuevo hasta el resumen; lo que no es unir, escala', () => {
  assert.deepEqual(['link', 'escalate', undefined, 'otro'].map((modo) => flujoDe(modo)), [[1, FEED], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]]);
});

test('el paso siguiente y el anterior, dentro de su flujo; en los extremos, ninguno', () => {
  assert.deepEqual([siguienteDe('link', 1), siguienteDe('link', FEED), anteriorDe('link', FEED), anteriorDe('link', 1)], [FEED, undefined, 1, undefined]);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => siguienteDe('escalate', n)), [2, 3, 4, 5, undefined]);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => anteriorDe('escalate', n)), [undefined, 1, 2, 3, 4]);
  assert.deepEqual([siguienteDe(undefined, 3), anteriorDe(undefined, 3)], [4, 2]);
  assert.deepEqual([siguienteDe('escalate', FEED), anteriorDe('escalate', FEED)], [1, undefined]);
});

test('el comentario para el escalado empieza con lo nuevo: la incidencia, su centro y las notas inicial y de análisis que haya', () => {
  assert.equal(comentarioDelFeed(ISSUE, COMPROBADO), COMENTARIO_DEL_FEED);
  assert.equal(comentarioDelFeed({ id: 'INC2', center: '' }, BLOQUEADO), `Nueva incidencia relacionada: INC2.\n\nAnálisis: ${ANALISIS.text}`);
  assert.equal(comentarioDelFeed(ISSUE, SOLO_INICIAL), 'Nueva incidencia relacionada: INC1 (centro 100497).\n\nSituación inicial: La PDA 3 no lee');
  assert.equal(comentarioDelFeed({ id: 'INC2' }, { notes: [] }), 'Nueva incidencia relacionada: INC2.');
});

test('paso 1: seguir sin unir no pide nada; al unir, una clave elegida y válida', () => {
  assert.equal(falta(1, { mode: 'escalate' }), null);
  assert.equal(falta(1, {}), null);
  assert.deepEqual(falta(1, { mode: 'link' }), { field: 'linked', text: 'Elige el escalado para seguir' });
  assert.deepEqual(falta(1, { mode: 'link', linked: '  ' }), { field: 'linked', text: 'Elige el escalado para seguir' });
  assert.deepEqual(falta(1, { mode: 'link', linked: 'other', linkedOther: ' ' }), { field: 'linkedOther', text: 'Elige el escalado para seguir' });
  assert.equal(falta(1, { mode: 'link', linked: 'SISUPAC-9211' }), null);
  assert.equal(falta(1, { mode: 'link', linked: 'other', linkedOther: 'ITD: ERA-4170' }), null);
  assert.deepEqual(falta(1, { mode: 'link', linked: 'MOCA' }), { field: 'linked', text: 'Escribe una clave válida para seguir' });
  assert.deepEqual(falta(1, { mode: 'link', linked: 'other', linkedOther: 'MOCA' }), { field: 'linkedOther', text: 'Escribe una clave válida para seguir' });
  assert.deepEqual(falta(1, { mode: 'link', linked: 'other', linkedOther: 'ERA-1 ERA-2' }), { field: 'linkedOther', text: 'Escribe una clave válida para seguir' });
});

test('paso 2: un equipo elegido; fuera del mapa, con su nombre escrito', () => {
  assert.deepEqual(falta(2, {}), { field: 'dest', text: 'Elige el equipo para seguir' });
  assert.deepEqual(falta(2, { dest: ' ' }), { field: 'dest', text: 'Elige el equipo para seguir' });
  assert.deepEqual(falta(2, { dest: 'other' }), { field: 'destOther', text: 'Escribe el equipo para seguir' });
  assert.deepEqual(falta(2, { dest: 'other', destOther: '  ' }), { field: 'destOther', text: 'Escribe el equipo para seguir' });
  assert.equal(falta(2, { dest: 'other', destOther: 'Equipo X' }), null);
  assert.equal(falta(2, { dest: 'sisupac', destOther: '' }), null);
});

test('paso 3: el motivo, escrito', () => {
  assert.deepEqual(falta(3, {}), { field: 'reason', text: 'Cuenta el motivo para seguir' });
  assert.deepEqual(falta(3, { reason: ' \n ' }), { field: 'reason', text: 'Cuenta el motivo para seguir' });
  assert.equal(falta(3, { reason: 'x' }), null);
});

test('paso 4: desarrollo pide lo mínimo obligatorio (el chat, solo si aplica); sin ticket que lo deje escrito, lo que se ha enviado', () => {
  assert.deepEqual(falta(4, { dest: 'sisupac' }), FALTA_LO_MINIMO);
  assert.deepEqual(falta(4, { dest: 'sisupac', mins: 'form,chat' }), FALTA_LO_MINIMO);
  assert.deepEqual(falta(4, { dest: 'sisupac', mins: 'logs' }), FALTA_LO_MINIMO);
  assert.equal(falta(4, { dest: 'sisupac', mins: 'form,logs' }), null);
  assert.equal(falta(4, { dest: 'sisupac', mins: 'logs,chat,form' }), null);
  assert.equal(falta(4, { dest: 'maestros' }), null);
  assert.equal(falta(4, { dest: 'changemgt' }), null);
  assert.deepEqual(['operaciones', 'as400', 'other', undefined].map((dest) => falta(4, { dest })), [FALTA_LA_EVIDENCIA, FALTA_LA_EVIDENCIA, FALTA_LA_EVIDENCIA, FALTA_LA_EVIDENCIA]);
  assert.deepEqual(falta(4, { dest: 'operaciones', sent: '  ' }), FALTA_LA_EVIDENCIA);
  assert.equal(falta(4, { dest: 'operaciones', sent: 'Correo de las 10:12' }), null);
});

test('el resumen no pide nada; actualizar el escalado, el comentario; un paso que no existe, nada', () => {
  assert.equal(falta(5, {}), null);
  assert.deepEqual(falta(FEED, { mode: 'link', comment: ' ' }), FALTA_EL_COMENTARIO);
  assert.deepEqual(falta(FEED, {}), FALTA_EL_COMENTARIO);
  assert.equal(falta(FEED, { mode: 'link', comment: 'x' }), null);
  assert.deepEqual([0, 7, undefined].map((n) => falta(n, {})), [null, null, null]);
});

test('un borrador nuevo se retoma en su paso si los de antes siguen completos; nunca más allá del resumen', () => {
  assert.equal(pasoDondeSeguir(null, CONTEXTO), 1);
  assert.equal(pasoDondeSeguir(undefined, CONTEXTO), 1);
  assert.deepEqual([1, 2, 3, 4, 5].map((step) => pasoDondeSeguir({ ...COMPLETO, step }, CONTEXTO)), [1, 2, 3, 4, 5]);
  assert.deepEqual(['3', '5', 9, 0, undefined, 'x'].map((step) => pasoDondeSeguir({ ...COMPLETO, step }, CONTEXTO)), [3, 5, 5, 1, 1, 1]);
});

test('si un paso de antes ya no está completo, el borrador se retoma en el primero que falta', () => {
  assert.equal(pasoDondeSeguir({ ...COMPLETO, mins: 'form', step: '5' }, CONTEXTO), 4);
  assert.equal(pasoDondeSeguir({ ...COMPLETO, reason: '', step: 5 }, CONTEXTO), 3);
  assert.equal(pasoDondeSeguir({ ...COMPLETO, dest: '', step: 4 }, CONTEXTO), 2);
  assert.equal(pasoDondeSeguir({ ...COMPLETO, reason: '', mins: '', step: 2 }, CONTEXTO), 2);
});

test('al unir, el borrador vuelve al comentario si la clave sigue valiendo; si no, al paso 1', () => {
  assert.deepEqual([FEED, '6'].map((step) => pasoDondeSeguir({ mode: 'link', linked: 'SISUPAC-9211', step }, CONTEXTO)), [FEED, FEED]);
  assert.deepEqual([1, 3, undefined].map((step) => pasoDondeSeguir({ mode: 'link', linked: 'SISUPAC-9211', step }, CONTEXTO)), [1, 1, 1]);
  assert.equal(pasoDondeSeguir({ mode: 'link', linked: 'other', linkedOther: 'MOCA', step: FEED }, CONTEXTO), 1);
  assert.equal(pasoDondeSeguir({ mode: 'link', linked: '', step: FEED }, CONTEXTO), 1);
});

test('paso 1: unir a una clave que no está entre las coincidencias se avisa antes de seguir', () => {
  assert.equal(aviso(1, { mode: 'link', linked: 'SISUPAC-9211' }), null);
  assert.equal(aviso(1, { mode: 'link', linked: 'other', linkedOther: 'itd: itsmecom-5804475' }), null);
  assert.equal(aviso(1, { mode: 'link', linked: 'SISUPAC-9211' }, ENCONTRADOS.slice(0, 1)), null);
  assert.deepEqual(aviso(1, { mode: 'link', linked: 'other', linkedOther: 'ITD: ERA-4170' }), { title: 'No está entre las coincidencias', ok: 'Unir igualmente', text: '¿ERA-4170 es el mismo problema?' });
  assert.deepEqual(aviso(1, { mode: 'link', linked: 'SISUPAC-9211' }, []), { title: 'No está entre las coincidencias', ok: 'Unir igualmente', text: '¿SISUPAC-9211 es el mismo problema?' });
  assert.deepEqual(aviso(1, { mode: 'link', linked: 'other', linkedOther: 'MOCA' }), { title: 'No está entre las coincidencias', ok: 'Unir igualmente', text: '¿undefined es el mismo problema?' });
  assert.equal(aviso(1, { mode: 'escalate', linked: 'ERA-1' }), null);
  assert.equal(aviso(1, {}), null);
});

test('paso 3: un motivo muy breve se avisa; desde el 15 % de lo pleno, no', () => {
  assert.deepEqual(aviso(3, { reason: '' }), MOTIVO_BREVE);
  assert.deepEqual(aviso(3, { reason: 'x'.repeat(59) }), MOTIVO_BREVE);
  assert.equal(aviso(3, { reason: 'x'.repeat(60) }), null);
  assert.equal(aviso(3, { reason: 'x'.repeat(400) }), null);
  assert.throws(() => aviso(3, {}), TypeError);
});

test('paso 4: se avisa si el Jira lleva una prioridad que no es la de su criticidad; sin Jira o sin elegirla, no', () => {
  assert.deepEqual(aviso(4, { dest: 'sisupac', jiraPriority: 'BLOCKER' }), { title: 'Prioridad del Jira distinta', ok: 'Continuar', text: 'Por su criticidad le toca «Muy importante»; has elegido «Bloqueo».' });
  assert.deepEqual(avisoDelPaso(4, { dest: 'courier', jiraPriority: 'HIGH' }, { ...CONTEXTO, issue: { ...ISSUE, priority: 'LOW' } }), { title: 'Prioridad del Jira distinta', ok: 'Continuar', text: 'Por su criticidad le toca «Importante»; has elegido «Muy importante».' });
  assert.equal(avisoDelPaso(4, { dest: 'courier', jiraPriority: 'MEDIUM' }, { ...CONTEXTO, issue: { ...ISSUE, priority: 'LOW' } }), null);
  assert.equal(aviso(4, { dest: 'sisupac', jiraPriority: 'HIGH', reason: '' }), null);
  assert.equal(aviso(4, { dest: 'sisupac', jiraPriority: '' }), null);
  assert.equal(aviso(4, { dest: 'sisupac' }), null);
  assert.equal(aviso(4, { dest: 'maestros', jiraPriority: 'BLOCKER' }), null);
  assert.equal(aviso(4, { dest: 'maestros', jiraPriority: '' }), null);
});

test('paso 4: sin ticket que lo deje escrito, se avisa si lo que se ha enviado es muy breve', () => {
  assert.deepEqual(aviso(4, { dest: 'operaciones', sent: 'Correo', jiraPriority: 'BLOCKER' }), EVIDENCIA_BREVE);
  assert.deepEqual(aviso(4, { dest: 'other', destOther: 'X', sent: 'x'.repeat(59) }), EVIDENCIA_BREVE);
  assert.deepEqual(aviso(4, { dest: 'as400', sent: '' }), EVIDENCIA_BREVE);
  assert.equal(aviso(4, { dest: 'operaciones', sent: 'x'.repeat(60) }), null);
  assert.equal(aviso(4, { dest: 'operaciones', sent: 'Correo a operaciones a las 10:12 con los logs del proceso y la captura.' }), null);
  assert.throws(() => aviso(4, { dest: 'operaciones' }), TypeError);
});

test('los demás pasos no avisan de nada', () => {
  const valores = { mode: 'link', linked: 'ERA-1', reason: '', dest: 'sisupac', jiraPriority: 'BLOCKER', sent: '' };
  assert.deepEqual([0, 2, 5, FEED, undefined].map((n) => aviso(n, valores)), [null, null, null, null, null]);
});

test('sin borrador: la prioridad de su criticidad, el análisis como motivo, el comentario con lo nuevo y seguir sin unir', () => {
  assert.deepEqual(valoresDeInicio({ issue: ISSUE, abiertos: ENCONTRADOS, comprobado: COMPROBADO, guardado: null }), { jiraPriority: 'HIGH', reason: ANALISIS.text, comment: COMENTARIO_DEL_FEED, mode: 'escalate' });
  assert.deepEqual(['TEC: MOCA', 'SISUPAC-1 ERA-2', '', undefined].map((vendorTicket) => valoresDeInicio({ issue: { ...ISSUE, vendorTicket }, abiertos: ENCONTRADOS, comprobado: COMPROBADO, guardado: undefined }).mode), ['escalate', 'escalate', 'escalate', 'escalate']);
});

test('si la foto trae el ticket del proveedor, se propone unirla a él: de la lista si está, o como otro', () => {
  assert.deepEqual(valoresDeInicio({ issue: ISSUE_SISU, abiertos: ENCONTRADOS, comprobado: COMPROBADO, guardado: null }), { jiraPriority: 'CRITICAL', reason: ANALISIS.text, comment: COMENTARIO_DEL_FEED, mode: 'link', linked: 'SISUPAC-9211' });
  assert.deepEqual(valoresDeInicio({ issue: ISSUE_SISU, abiertos: ENCONTRADOS.slice(0, 1), comprobado: COMPROBADO, guardado: null }).linked, 'SISUPAC-9211');
  assert.deepEqual(valoresDeInicio({ issue: { ...ISSUE, vendorTicket: 'TEC: SGAMSRAP-8777' }, abiertos: ENCONTRADOS, comprobado: COMPROBADO, guardado: null }), { jiraPriority: 'HIGH', reason: ANALISIS.text, comment: COMENTARIO_DEL_FEED, mode: 'link', linked: 'other', linkedOther: 'SGAMSRAP-8777' });
  assert.deepEqual(valoresDeInicio({ issue: ISSUE_SISU, abiertos: [], comprobado: COMPROBADO, guardado: null }).linkedOther, 'SISUPAC-9211');
});

test('con borrador: lo guardado tal cual; si no tiene comentario, el de lo nuevo', () => {
  assert.deepEqual(valoresDeInicio({ issue: ISSUE, abiertos: [], comprobado: COMPROBADO, guardado: GUARDADO }), { ...GUARDADO, comment: COMENTARIO_DEL_FEED });
  assert.deepEqual(valoresDeInicio({ issue: ISSUE_SISU, abiertos: ENCONTRADOS, comprobado: COMPROBADO, guardado: { ...GUARDADO, comment: 'Lo mío' } }), { ...GUARDADO, comment: 'Lo mío' });
  assert.deepEqual(valoresDeInicio({ issue: ISSUE, abiertos: [], comprobado: COMPROBADO, guardado: { mode: 'link' } }), { mode: 'link', comment: COMENTARIO_DEL_FEED });
});

test('el aviso al acabar: lo hecho en Remedy, escalada (por la causa raíz si estaba resuelta) o unida a su ticket; el Jira aún no se crea', () => {
  assert.deepEqual([avisoDeLoHecho({ target: 'SISUPAC · N3 SISU', mode: 'escalate' }, ISSUE), avisoDeLoHecho({ target: 'Maestros · N2', mode: 'escalate' }, ISSUE_SISU), avisoDeLoHecho({ target: 'SISUPAC-9211', mode: 'link' }, ISSUE), avisoDeLoHecho({ target: 'SISUPAC-9211', mode: 'link' }, ISSUE_SISU)], [ESCALADA_A_SISUPAC, POR_LA_CAUSA_RAIZ, UNIDA_A_SISUPAC, UNIDA_POR_LA_CAUSA_RAIZ]);
});

test('el aviso al acabar, con lo que dice el bridge: su aviso, los antecedentes, el bug del sistema y el comentario en el Jira', () => {
  assert.equal(avisoDeLoHecho({ target: 'X', mode: 'escalate', result: { warning: 'Remedy no responde.' } }, ISSUE), 'Remedy no responde.');
  assert.equal(avisoDeLoHecho({ target: 'X', mode: 'escalate', result: { background: 'added', categorized: true } }, ISSUE), 'Escalada a X: nota [NUEVO ESCALADO], aviso al centro y Pendiente (proveedor), y los antecedentes con lo buscado en Jira; categorizada como bug del sistema en Remedy. El Jira aún no se crea (falta conectar SIGLO).');
  assert.equal(avisoDeLoHecho({ target: 'ERA-1', mode: 'link', result: { jira: 'commented', categorized: true } }, ISSUE), 'Unida a ERA-1: Pendiente de proveedor y centro avisado; categorizada como bug del sistema en Remedy, y comentado en el Jira.');
});
