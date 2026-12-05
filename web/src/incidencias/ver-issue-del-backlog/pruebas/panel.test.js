import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { SIN_PRIORIZAR } from '../constantes.js';
import { clicar, lateral, montar } from './ayudantes.js';
import { DETALLE } from './constantes.js';

test('abrir una fila: olvida lo de asignar, avisa del cambio con «Cargando…», pide la issue mientras se prepara asignar y la pinta en el lateral', async (t) => {
  const { raiz, sucesos, panel } = montar(t, { INC1: DETALLE });
  const abriendo = panel.alternar('INC1');
  const cargando = [panel.abierta(), lateral(raiz).textContent];
  await abriendo;
  assert.deepEqual([cargando, sucesos, Boolean(raiz.querySelector(conMarca('panel-de-la-issue')))], [['INC1', 'Cargando…'], [['olvida'], ['cambia'], ['pide', 'INC1'], ['prepara']], true]);
});

test('pulsar otra vez la abierta la cierra: olvida lo de asignar y avisa del cambio', async (t) => {
  const { sucesos, panel } = montar(t, { INC1: DETALLE });
  await panel.alternar('INC1');
  sucesos.length = 0;
  await panel.alternar('INC1');
  assert.deepEqual([panel.abierta(), sucesos], [null, [['olvida'], ['cambia']]]);
});

test('si no se puede pedir, avisa con su motivo y la cierra; si mientras llegaba se abrió otra, no toca nada', async (t) => {
  const { sucesos, panel, pendientes } = montar(t, { INC1: new Error('Sin bridge'), INC2: 'espera', INC3: DETALLE });
  await panel.alternar('INC1');
  const fallo = [panel.abierta(), sucesos.filter(([que]) => que === 'avisa')];
  const dos = panel.alternar('INC2');
  await panel.alternar('INC3');
  pendientes.INC2(DETALLE);
  await dos;
  assert.deepEqual([fallo, panel.abierta()], [[null, [['avisa', 'No se pudo abrir la incidencia: Sin bridge']]], 'INC3']);
});

test('si falla la que ya no está abierta, no avisa ni cierra la abierta', async (t) => {
  const { sucesos, panel } = montar(t, { INC1: new Error('Sin bridge'), INC3: DETALLE });
  const una = panel.alternar('INC1');
  await panel.alternar('INC3');
  await una;
  assert.deepEqual([panel.abierta(), sucesos.some(([que]) => que === 'avisa')], ['INC3', false]);
});

test('la × lo cierra; Priorizar avisa de que aún no está; pulsar fuera no hace nada', async (t) => {
  const { raiz, sucesos, panel } = montar(t, { INC1: { ...DETALLE, issue: { ...DETALLE.issue, prio: false } } });
  await panel.alternar('INC1');
  await clicar(raiz.querySelector('[data-prioritize]'));
  await clicar(raiz.querySelector(conMarca('fuera')));
  const antes = [...sucesos];
  await clicar(raiz.querySelector('[data-side-close]'));
  assert.deepEqual([antes.at(-1), panel.abierta(), sucesos.slice(antes.length)], [['avisa', SIN_PRIORIZAR], null, [['olvida'], ['cambia']]]);
});

test('repintar pinta en el lateral con la hora de la lista; sin lateral, no hace nada; cerrar desde fuera la cierra', async (t) => {
  const { raiz, panel } = montar(t, { INC1: DETALLE });
  await panel.alternar('INC1');
  lateral(raiz).innerHTML = '';
  panel.repintar();
  const repintado = Boolean(raiz.querySelector(conMarca('panel-de-la-issue')));
  panel.cerrar();
  lateral(raiz).remove();
  panel.repintar();
  await asentar();
  assert.deepEqual([repintado, panel.abierta(), panel.html(new Date())], [true, null, '<p class="bl-empty">Cargando…</p>']);
});

test('un doble clic en un desplegable del panel (las notas de Remedy o una nota) lo abre una sola vez: el segundo clic no cuenta', async (t) => {
  const { raiz, panel } = montar(t, { INC1: DETALLE });
  await panel.alternar('INC1');
  const resumen = raiz.querySelector(`${conMarca('notas-de-remedy')} summary`);
  const [primero, segundo] = [1, 2].map((detail) => { const e = new window.MouseEvent('click', { bubbles: true, cancelable: true, detail }); resumen.dispatchEvent(e); return e.defaultPrevented; });
  const nota = raiz.querySelector(`${conMarca('nota-de-remedy')} summary`);
  const enNota = new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 2 });
  nota.dispatchEvent(enNota);
  const fuera = new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 2 });
  raiz.querySelector(conMarca('fuera')).dispatchEvent(fuera);
  assert.deepEqual([primero, segundo, enNota.defaultPrevented, fuera.defaultPrevented], [false, true, true, false]);
});
