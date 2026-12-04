import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { buscar, clicar, de, dobleClic, elegirRegla, filas, montar } from './ayudantes.js';
import { DATOS, SIN_FOTO, VACIO } from './constantes.js';

test('al enseñarse pide la cola con la regla básica y pinta las tarjetas y la lista', async (t) => {
  const { raiz, sucesos, backlog } = montar(t, { respuestas: [DATOS] });
  await backlog.ensenar();
  assert.deepEqual([sucesos, filas(raiz), Boolean(de(raiz, conMarca('tarjetas-del-backlog')))], [[['pide', 'basic']], ['INC1', 'INC2', 'INC3'], true]);
});

test('sin foto lo dice; con la cola vacía, también; y si no puede pedirla, dice por qué, escapado', async (t) => {
  const sinFoto = montar(t, { respuestas: [SIN_FOTO] });
  await sinFoto.backlog.ensenar();
  const vacio = montar(t, { respuestas: [VACIO] });
  await vacio.backlog.ensenar();
  const fallo = montar(t, { respuestas: [new Error('<sin red>')] });
  await fallo.backlog.ensenar();
  assert.deepEqual([Boolean(de(sinFoto.raiz, conMarca('backlog-sin-foto'))), Boolean(de(vacio.raiz, conMarca('backlog-vacio'))), de(fallo.raiz, conMarca('backlog-sin-cargar')).innerHTML], [true, true, 'No se pudo cargar el backlog: &lt;sin red&gt;']);
});

test('pulsar una tarjeta filtra la lista y la marca; pulsarla otra vez la quita; «Ver todas» lo limpia todo', async (t) => {
  const { raiz, backlog } = montar(t, { respuestas: [DATOS] });
  await backlog.ensenar();
  await clicar(de(raiz, '[data-value="sga"]'));
  const sga = [filas(raiz), de(raiz, '[data-value="sga"]').getAttribute('aria-pressed')];
  await clicar(de(raiz, '[data-key="prio"]'));
  await clicar(de(raiz, '[data-key="prio"]'));
  await clicar(de(raiz, '[data-value="LOW"]'));
  const baja = filas(raiz);
  await clicar(de(raiz, '[data-key="all"]'));
  assert.deepEqual([sga, baja, filas(raiz), Boolean(de(raiz, conMarca('cuantas-se-ven')))], [[['INC2', 'INC3'], 'true'], ['INC3'], ['INC1', 'INC2', 'INC3'], false]);
});

test('buscar repinta la lista sin perder el foco ni el cursor', async (t) => {
  const { raiz, backlog } = montar(t, { respuestas: [DATOS] });
  await backlog.ensenar();
  await buscar(raiz, 'hht', 2);
  const buscador = de(raiz, '[data-q]');
  assert.deepEqual([filas(raiz), document.activeElement === buscador, buscador.selectionStart, buscador.value], [['INC2'], true, 2, 'hht']);
});

test('elegir otra regla vuelve a pedir la cola con ella; si falla, avisa con su motivo', async (t) => {
  const { raiz, sucesos, backlog } = montar(t, { respuestas: [DATOS, { ...DATOS, rule: 'r2' }, new Error('Sin regla')] });
  await backlog.ensenar();
  await elegirRegla(raiz, 'r2');
  await elegirRegla(raiz, 'r3');
  assert.deepEqual(sucesos, [['pide', 'basic'], ['pide', 'r2'], ['pide', 'r3'], ['avisa', 'No se pudo ordenar el backlog: Sin regla']]);
});

test('recargar: mientras va, la fecha se apaga y dice «Actualizando…»; si llega lo mismo, no repinta la lista y vuelve la fecha', async (t) => {
  const { raiz, backlog, pendientes } = montar(t, { respuestas: [DATOS, 'espera'] });
  await backlog.ensenar();
  const lista = de(raiz, conMarca('lista-del-backlog'));
  await clicar(de(raiz, '[data-reload]'));
  const mientras = [de(raiz, '[data-reload]').disabled, de(raiz, '[data-reload]').textContent];
  const listaMientras = de(raiz, conMarca('lista-del-backlog'));
  pendientes[0](DATOS);
  await asentar();
  assert.deepEqual([mientras, de(raiz, conMarca('lista-del-backlog')) === listaMientras, listaMientras === lista, de(raiz, '[data-reload]').disabled, de(raiz, '[data-reload]').textContent], [[true, 'Actualizando…'], true, false, false, '29/10 08:05']);
});

test('recargar con algo nuevo repinta; si falla, avisa y la fecha vuelve', async (t) => {
  const { raiz, sucesos, backlog } = montar(t, { respuestas: [DATOS, VACIO, new Error('Sin bridge')] });
  await backlog.ensenar();
  await clicar(de(raiz, '[data-reload]'));
  const nuevo = Boolean(de(raiz, conMarca('backlog-vacio')));
  await clicar(de(raiz, '[data-reload]'));
  assert.deepEqual([nuevo, sucesos.at(-1), de(raiz, '[data-reload]').disabled], [true, ['avisa', 'No se pudo actualizar el backlog: Sin bridge'], false]);
});

test('pulsar una fila, o algo dentro de ella, avisa con su id; el lateral sale con la abierta marcada', async (t) => {
  const lateral = { abierta: () => 'INC2', html: () => '<p data-marca="lateral">x</p>' };
  const { raiz, sucesos, backlog } = montar(t, { respuestas: [DATOS], lateral });
  await backlog.ensenar();
  await clicar(de(raiz, '[data-id="INC3"] .iss-text'));
  assert.deepEqual([sucesos.at(-1), Boolean(de(raiz, conMarca('lateral'))), de(raiz, '.bl-row.on').dataset.id], [['fila', 'INC3'], true, 'INC2']);
});

test('el selector de la regla se abre sin filtrar; pulsar fuera de todo no hace nada; pintar repinta con lo que tiene', async (t) => {
  const { raiz, sucesos, backlog } = montar(t, { respuestas: [DATOS] });
  await backlog.ensenar();
  await clicar(de(raiz, '[data-pick-btn]'));
  const abierto = de(raiz, '[data-pick-btn]').getAttribute('aria-expanded');
  await clicar(de(raiz, '.bl-head'));
  de(raiz, '.bl-page').remove();
  backlog.pintar();
  assert.deepEqual([abierto, sucesos, filas(raiz)], ['true', [['pide', 'basic']], ['INC1', 'INC2', 'INC3']]);
});

test('ponerse al día desde fuera vuelve a pedir la cola; sin foto y sin nada nuevo, la vuelve a pintar igual', async (t) => {
  const { raiz, sucesos, backlog } = montar(t, { respuestas: [SIN_FOTO, SIN_FOTO] });
  await backlog.ensenar();
  await backlog.ponerseAlDia();
  assert.deepEqual([sucesos, Boolean(de(raiz, conMarca('backlog-sin-foto')))], [[['pide', 'basic'], ['pide', 'basic']], true]);
});

test('un doble clic cuenta como uno: en una tarjeta la marca una vez, en una fila avisa una vez y el selector de la regla se queda abierto', async (t) => {
  const { raiz, sucesos, backlog } = montar(t, { respuestas: [DATOS] });
  await backlog.ensenar();
  await dobleClic(de(raiz, '[data-value="LOW"]'));
  const baja = [filas(raiz), de(raiz, '[data-value="LOW"]').getAttribute('aria-pressed')];
  await dobleClic(de(raiz, '[data-id="INC3"]'));
  await dobleClic(de(raiz, '[data-pick-btn]'));
  assert.deepEqual([baja, sucesos.filter(([que]) => que === 'fila'), de(raiz, '[data-pick-btn]').getAttribute('aria-expanded')], [[['INC3'], 'true'], [['fila', 'INC3']], 'true']);
});
