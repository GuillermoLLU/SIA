import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAUSA_ENTRE_DIALOGOS_MS } from '../../../ui/constantes-dialogo.js';
import { FLASH_MS } from '../../../ui/wizard.js';
import { aceptar, avanzar, cancelar, conBorrador, dialogo, enviar, escribir, llamadasA, marcas, montar, parpadea, pasoDe, pie, pulsar, senalado, teclear, visibles } from './ayudantes.js';
import { AL_GUARDAR, EN_EL_DESTINO, EN_EL_MOTIVO, EN_REQUISITOS, PARA_UNIR, SIN_ENLAZAR } from './constantes-pantalla.js';
import { GUARDADO } from './constantes.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

test('nuevo escalado: de las coincidencias al destino; se guarda el borrador con el paso, se marcan los pasos y los botones dicen adónde llevan', async (t) => {
  const { f, llamadas } = await montar(t);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), visibles(f()), f().querySelector(conMarca('barra-de-pasos')).hidden, marcas(f()), pie(f()), document.activeElement.name], [2, [2], false, ['2*', '3-', '4-', '5-'], ['Coincidencias', 'Motivo'], 'dest']);
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR).map(({ step, mode }) => [step, mode]), [['2', 'escalate']]);
  assert.match(f().querySelector('[data-autosave]').textContent, /^Borrador guardado 28\/10 \d\d:21$/);
});

test('sin destino no se sale del paso: la lista parpadea y dice qué falta; «otro equipo» vacío o con espacios, tampoco; con una letra, sí', async (t) => {
  const { f } = await conBorrador(t, EN_EL_DESTINO);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f()), f().querySelector(conMarca('lista-de-destinos')).classList.contains('blink')], [2, ['Elige el equipo para seguir'], true]);
  await avanzar(t, FLASH_MS);
  await pulsar(f().querySelector('[name="dest"][value="other"]'));
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f()), parpadea(f())], [2, ['Escribe el equipo para seguir'], ['destOther']]);
  await avanzar(t, FLASH_MS);
  teclear(f().elements.destOther, '   ');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f())], [2, ['Escribe el equipo para seguir']]);
  teclear(f().elements.destOther, 'X');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), document.activeElement.dataset.ed], [3, 'reason']);
});

test('el motivo vacío o con espacios no deja seguir; muy breve (59) pregunta: cancelar se queda y continuar pasa; con 60 ya no pregunta', async (t) => {
  const { f } = await conBorrador(t, EN_EL_MOTIVO);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f()), parpadea(f())], [3, ['Cuenta el motivo para seguir'], ['reason']]);
  escribir(f(), ' \n ');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f())], [3, ['Cuenta el motivo para seguir']]);
  escribir(f(), 'x'.repeat(59));
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual(dialogo(), ['Motivo muy breve', 'El destino puede devolverla.', 'Continuar']);
  await cancelar();
  assert.deepEqual([pasoDe(f()), dialogo()], [3, null]);
  await avanzar(t, PAUSA_ENTRE_DIALOGOS_MS);
  await pulsar(f().querySelector('[data-step-next]'));
  await aceptar();
  assert.equal(pasoDe(f()), 4);
  await pulsar(f().querySelector('[data-step-back]'));
  escribir(f(), 'x'.repeat(60));
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), dialogo()], [4, null]);
});

test('lo mínimo de desarrollo: sin marcar, con uno solo o solo el opcional no se sigue; la prioridad del Jira distinta de la que le toca pregunta', async (t) => {
  const { f } = await conBorrador(t, { ...EN_REQUISITOS, mins: '', jiraPriority: 'BLOCKER' });
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f()), f().querySelector('[data-mins-box]').classList.contains('blink')], [4, ['Confirma lo mínimo para seguir'], true]);
  await pulsar(f().querySelector('[data-min="chat"]'));
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), f().elements.mins.value], [4, 'chat']);
  await pulsar(f().querySelector('[data-min="form"]'));
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), f().elements.mins.value], [4, 'form,chat']);
  await pulsar(f().querySelector('[data-min="logs"]'));
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual(dialogo(), ['Prioridad del Jira distinta', 'Por su criticidad le toca «Muy importante»; has elegido «Bloqueo».', 'Continuar']);
  await cancelar();
  await avanzar(t, PAUSA_ENTRE_DIALOGOS_MS);
  await pulsar(f().querySelector('[name="jiraPriority"][value="HIGH"]'));
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), dialogo(), f().elements.mins.value], [5, null, 'form,chat,logs']);
});

test('un destino sin herramienta pide la evidencia: vacía o con espacios no sigue; muy breve (hasta 59) pregunta; con 60, pasa al resumen', async (t) => {
  const { f } = await conBorrador(t, { ...EN_REQUISITOS, dest: 'operaciones', mins: '', sent: '' });
  assert.deepEqual([f().querySelector('[name="jiraPriority"]').type, f().querySelector('[data-mins-box]'), f().elements.sent.tagName], ['hidden', null, 'TEXTAREA']);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f()), parpadea(f())], [4, ['Cuenta qué has enviado para seguir'], ['sent']]);
  teclear(f().elements.sent, '  ');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f())], [4, ['Cuenta qué has enviado para seguir']]);
  teclear(f().elements.sent, 'Correo');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual(dialogo(), ['Evidencia muy breve', 'Es la única prueba del escalado.', 'Continuar']);
  await cancelar();
  teclear(f().elements.sent, 'x'.repeat(59));
  await avanzar(t, PAUSA_ENTRE_DIALOGOS_MS);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.equal(dialogo()[0], 'Evidencia muy breve');
  await cancelar();
  teclear(f().elements.sent, 'x'.repeat(60));
  await avanzar(t, PAUSA_ENTRE_DIALOGOS_MS);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), dialogo(), f().elements.sent.value.length], [5, null, 60]);
});

test('la barra de pasos lleva a los ya alcanzados: atrás, sí; el mismo o uno sin alcanzar, no; hacia delante con algo vacío, se para en ese paso y lo señala', async (t) => {
  const { f, llamadas } = await conBorrador(t, GUARDADO);
  await pulsar(f().querySelector('[data-step-mark="4"]'));
  await pulsar(f().querySelector('[data-step-mark="5"]'));
  assert.deepEqual([pasoDe(f()), llamadasA(llamadas, AL_GUARDAR)], [4, []]);
  await pulsar(f().querySelector(`[data-step-mark="2"] ${conMarca('nombre-del-paso')}`));
  assert.deepEqual([pasoDe(f()), marcas(f()), llamadasA(llamadas, AL_GUARDAR).map(({ step }) => step)], [2, ['2*', '3', '4', '5-'], ['2']]);
  await pulsar(f().querySelector('[data-step-mark="4"]'));
  assert.equal(pasoDe(f()), 4);
  await pulsar(f().querySelector('[data-step-mark="2"]'));
  escribir(f(), '');
  await pulsar(f().querySelector('[data-step-mark="4"]'));
  assert.deepEqual([pasoDe(f()), senalado(f())], [3, ['Cuenta el motivo para seguir']]);
  await avanzar(t, FLASH_MS);
  await pulsar(f().querySelector('[data-step-mark="4"]'));
  assert.deepEqual([pasoDe(f()), senalado(f())], [3, ['Cuenta el motivo para seguir']]);
});

test('atrás vuelve al anterior; en las coincidencias, sin atrás ni barra de pasos', async (t) => {
  const { f } = await conBorrador(t, { ...EN_REQUISITOS, step: '3' });
  await pulsar(f().querySelector('[data-step-back]'));
  assert.deepEqual([pasoDe(f()), pie(f())], [2, ['Coincidencias', 'Motivo']]);
  await pulsar(f().querySelector('[data-step-back]'));
  assert.deepEqual([pasoDe(f()), pie(f()), f().querySelector(conMarca('barra-de-pasos')).hidden, f().elements.mode.value], [1, ['Nuevo escalado'], true, 'escalate']);
});

test('Intro en un paso es como «Siguiente»; el doble clic no salta dos pasos', async (t) => {
  const { f, llamadas } = await conBorrador(t, { ...EN_REQUISITOS, step: '2' });
  await enviar(f());
  assert.equal(pasoDe(f()), 3);
  await pulsar(f().querySelector('[data-step-next]'), 1);
  await pulsar(f().querySelector('[data-step-next]'), 2);
  assert.deepEqual([pasoDe(f()), llamadasA(llamadas, AL_GUARDAR).map(({ step }) => step)], [4, ['3', '4']]);
});

test('si la ventana se cierra mientras pregunta, no se cambia de paso', async (t) => {
  const { f, raiz, escalador } = await conBorrador(t, { ...EN_REQUISITOS, step: '3', reason: 'corto' });
  const formulario = f();
  await pulsar(formulario.querySelector('[data-step-next]'));
  escalador.cerrar();
  raiz.querySelector(conMarca('ventana-de-escalar')).remove();
  await aceptar();
  assert.equal(pasoDe(formulario), 3);
});

test('en el último paso, «Siguiente» no lleva a ninguna parte', async (t) => {
  const { f, llamadas } = await conBorrador(t, PARA_UNIR);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), llamadasA(llamadas, AL_GUARDAR)], [6, []]);
});

test('unir a una coincidencia: lleva al comentario para su ticket; atrás vuelve a las coincidencias con ella elegida', async (t) => {
  const { f, llamadas } = await montar(t);
  await pulsar(f().querySelector('[name="linked"][value="SISUPAC-9211"]'));
  assert.deepEqual([f().elements.mode.value, pie(f())], ['link', ['Unir al ticket']]);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), visibles(f()), f().querySelector('[data-esc-feed-ticket]').textContent, pie(f()), dialogo()], [6, [6], 'SISUPAC-9211', ['Coincidencias', 'Actualizar escalado'], null]);
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR).map(({ step, mode, linked }) => [step, mode, linked]), [['6', 'link', 'SISUPAC-9211']]);
  await pulsar(f().querySelector('[data-step-back]'));
  assert.deepEqual([pasoDe(f()), f().elements.mode.value, f().querySelector('[name="linked"][value="SISUPAC-9211"]').checked, pie(f())], [1, 'link', true, ['Unir al ticket']]);
});

test('unir a un ticket buscado que no está entre las coincidencias pregunta si es el mismo problema', async (t) => {
  const { f } = await montar(t);
  teclear(f().elements.linkedOther, 'wospac-77');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual(dialogo(), ['No está entre las coincidencias', '¿WOSPAC-77 es el mismo problema?', 'Unir igualmente']);
  await aceptar();
  assert.deepEqual([pasoDe(f()), f().querySelector('[data-esc-feed-ticket]').textContent], [6, 'WOSPAC-77']);
});

test('unir sin ticket elegido señala las coincidencias; con una clave que no vale, la búsqueda', async (t) => {
  const { f } = await conBorrador(t, SIN_ENLAZAR);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f()), f().querySelector(conMarca('coincidencias')).classList.contains('blink')], [1, ['Elige el escalado para seguir'], true]);
  await avanzar(t, FLASH_MS);
  teclear(f().elements.linkedOther, 'hola');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), senalado(f()), parpadea(f()), f().querySelector(`${conMarca('buscador-de-tickets')} ${conMarca('aviso-de-lo-que-falta')}`).textContent], [1, ['Escribe una clave válida para seguir'], ['linkedOther'], 'Escribe una clave válida para seguir']);
});
