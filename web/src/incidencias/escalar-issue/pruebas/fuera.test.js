import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FALTA_EL_ENLACE, FALTA_LA_PLATAFORMA } from '../constantes.js';
import { abrirElPanel, errorDelPanel, panelAbierto, rellenarElPanel } from './ayudantes-fuera.js';
import { montar, pasoDe, pulsar } from './ayudantes.js';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';

test('«Escalado por fuera» está en el pie del primer paso, al lado de «Nuevo escalado», y no en los demás', async (t) => {
  const { f } = await montar(t);
  const boton = () => f().querySelector(conMarca('abrir-escalado-por-fuera'));
  const enElPrimero = [boton().hidden, boton().nextElementSibling === f().querySelector('[data-step-next]')];
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([enElPrimero, pasoDe(f()), boton().hidden], [[false, true], 2, true]);
});

test('pulsarlo abre el panel sobre el modal, con el foco en la plataforma y lo demás inerte; «Volver» lo cierra, vacío, y devuelve el foco al botón', async (t) => {
  const { f } = await montar(t);
  await abrirElPanel(f());
  const abierto = [panelAbierto(f()), document.activeElement === f().querySelector(conMarca('plataforma-del-escalado-por-fuera')), f().querySelector(conMarca('cuerpo-de-escalar')).inert];
  await pulsar(f().querySelector(conMarca('volver-del-escalado-por-fuera')));
  assert.deepEqual([abierto, panelAbierto(f()), f().querySelector('[data-esc-fuera]').innerHTML, f().querySelector(conMarca('cuerpo-de-escalar')).inert, document.activeElement === f().querySelector(conMarca('abrir-escalado-por-fuera'))], [[true, true, true], false, '', false, true]);
});

test('registrar sin la plataforma o sin el enlace dice lo primero que falta y no cierra; escribir quita el aviso', async (t) => {
  const { f, cerradas, avisos } = await montar(t);
  await abrirElPanel(f());
  await pulsar(f().querySelector(conMarca('registrar-el-escalado-por-fuera')));
  const sinNada = errorDelPanel(f());
  rellenarElPanel(f(), { plataforma: 'Correo' });
  const alEscribir = errorDelPanel(f());
  await pulsar(f().querySelector(conMarca('registrar-el-escalado-por-fuera')));
  assert.deepEqual([sinNada, alEscribir, errorDelPanel(f()), cerradas, avisos], [FALTA_LA_PLATAFORMA, null, FALTA_EL_ENLACE, [], []]);
});

test('registrar con la plataforma y el enlace cierra la ventana y avisa de que queda pendiente en Remedy, sin escalar ni guardar nada en el bridge', async (t) => {
  const { f, cerradas, avisos, escaladas, llamadas } = await montar(t);
  await abrirElPanel(f());
  rellenarElPanel(f(), { plataforma: 'Correo a Teleco', enlace: 'https://jira.test/browse/TEC-1', nota: 'Se cae cada media hora.' });
  await pulsar(f().querySelector(conMarca('registrar-el-escalado-por-fuera')));
  await pulsar(f().querySelector(conMarca('registrar-el-escalado-por-fuera')), 2);
  assert.deepEqual([cerradas, avisos, escaladas, llamadas.filter(({ clave }) => clave.startsWith('POST')).length], [[true], ['Pendiente registrar en Remedy el escalado por fuera de INC1: aún no está integrado.'], [], 0]);
});

test('Intro en un campo del panel registra el escalado por fuera sin enviar el formulario; Intro en la nota o otra tecla, no', async (t) => {
  const { f, avisos } = await montar(t);
  await abrirElPanel(f());
  const vacio = tecla(f().querySelector(conMarca('plataforma-del-escalado-por-fuera')), 'Enter');
  const sinNada = [vacio.defaultPrevented, pasoDe(f()), errorDelPanel(f())];
  rellenarElPanel(f(), { plataforma: 'Teams', enlace: 'TEC-1' });
  const otra = tecla(f().querySelector(conMarca('enlace-del-escalado-por-fuera')), 'a');
  const enLaNota = tecla(f().querySelector(conMarca('nota-del-escalado-por-fuera')), 'Enter');
  const antes = avisos.length;
  tecla(f().querySelector(conMarca('enlace-del-escalado-por-fuera')), 'Enter');
  assert.deepEqual([sinNada, otra.defaultPrevented, enLaNota.defaultPrevented, antes, avisos.length], [[true, 1, FALTA_LA_PLATAFORMA], false, false, 0, 1]);
});

test('el segundo clic de un doble clic en «Escalado por fuera» no hace nada', async (t) => {
  const { f } = await montar(t);
  await pulsar(f().querySelector(conMarca('abrir-escalado-por-fuera')), 2);
  assert.equal(panelAbierto(f()), false);
});
