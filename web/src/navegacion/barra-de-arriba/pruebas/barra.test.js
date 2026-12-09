import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clasesDelCuerpo, conMedidas, dobleClic, estadoDelArrastre, montar, pieza, puntero } from './ayudantes.js';
import { DE_TODO, SIN_CHAT, VOLVER } from './constantes.js';

test('la barra: la inicial, la marca con el logo, el botón de la IA y, según quién, flotando o con la app debajo', (t) => {
  const { pulsados } = montar(t, DE_TODO);
  pieza('abrir-configuracion').click();
  pieza('ir-al-chat').click();
  assert.deepEqual([pieza('abrir-configuracion').textContent, pieza('abrir-configuracion').title, pieza('abrir-configuracion').getAttribute('aria-label'), !!pieza('logo-de-prueba'), !!pieza('icono-del-candado'), pieza('ir-al-chat').hidden, clasesDelCuerpo(), pulsados],
    ['L', 'Luis · Configuración', 'Configuración de Luis', true, true, false, ['brand-nav', 'top-nav'], ['configuracion', 'chat']]);
});

test('sin el Chat no hay botón de la IA; quien solo tiene la mesa, con la barra flotando', (t) => {
  montar(t, SIN_CHAT);
  assert.deepEqual([pieza('ir-al-chat').hidden, clasesDelCuerpo()], [true, ['top-nav']]);
});

test('el nombre de la sección cambia con su entrada; en el Chat, el botón lleva de vuelta a la vista de la que se vino', (t) => {
  const { barra, pulsados } = montar(t, DE_TODO);
  barra.ensenar('backlog', 'Backlog', null);
  const fuera = [pieza('titulo-de-la-seccion').textContent, pieza('titulo-de-la-seccion').classList.contains('in'), pieza('ir-al-chat').title, !!pieza('ir-al-chat').querySelector('.ia-icon')];
  pieza('titulo-de-la-seccion').classList.remove('in');
  barra.ponerTitulo('Backlog');
  const igual = pieza('titulo-de-la-seccion').classList.contains('in');
  const vueltas = [];
  barra.ensenar('chat', 'Chat', { ...VOLVER, ir: () => vueltas.push('backlog') });
  pieza('ir-al-chat').click();
  const enElChat = [pieza('titulo-de-la-seccion').textContent, pieza('ir-al-chat').title, pieza('ir-al-chat').getAttribute('aria-label'), !!pieza('icono-de-volver')];
  barra.ensenar('chat', 'Chat', null);
  pieza('ir-al-chat').click();
  assert.deepEqual([fuera, igual, enElChat, vueltas, pulsados, pieza('ir-al-chat').title], [['Backlog', true, 'Chat', true], false, ['Chat', 'Volver a Backlog', 'Volver a Backlog', true], ['backlog'], ['chat'], 'Chat']);
});

test('arrastrar la inicial: hasta la mitad y soltar, vuelve todo a su sitio; un clic después del arrastre no abre Configuración', (t) => {
  const { pulsados } = montar(t, DE_TODO);
  conMedidas();
  puntero('pointerdown', 0);
  puntero('pointermove', 3);
  const quieta = estadoDelArrastre();
  puntero('pointermove', 40);
  const enMarcha = estadoDelArrastre();
  puntero('pointerup', 40);
  pieza('abrir-configuracion').click();
  pieza('abrir-configuracion').click();
  assert.deepEqual([quieta, enMarcha, estadoDelArrastre(), pulsados], [[false, '', '', false], [true, 'translateX(40px)', '0.8', false], [false, '', '', false], ['configuracion']]);
});

test('pasada la mitad, al soltar bloquea; al final, sin soltar; y al rato todo vuelve a su sitio', (t) => {
  const { pulsados } = montar(t, DE_TODO);
  conMedidas();
  t.mock.timers.enable({ apis: ['setTimeout'] });
  puntero('pointerdown', 0);
  puntero('pointermove', 60);
  puntero('pointerup', 60);
  const alSoltar = [...pulsados];
  t.mock.timers.tick(1000);
  const despues = estadoDelArrastre();
  puntero('pointerdown', 0);
  puntero('pointermove', 200);
  const alFinal = estadoDelArrastre();
  puntero('pointermove', 210);
  assert.deepEqual([alSoltar, despues, alFinal, pulsados], [['candado'], [false, '', '', false], [true, 'translateX(100px)', '1', true], ['candado', 'candado']]);
});

test('sin pasar de la mitad, o cancelado, o con otro botón del ratón, no bloquea', (t) => {
  const { pulsados } = montar(t, DE_TODO);
  conMedidas();
  puntero('pointerdown', 0, 2);
  puntero('pointermove', 90);
  puntero('pointerdown', 0);
  puntero('pointermove', 30);
  puntero('pointerup', 30);
  puntero('pointerdown', 0);
  puntero('pointermove', 70);
  puntero('pointercancel', 70);
  puntero('pointerup', 70);
  assert.deepEqual([pulsados, estadoDelArrastre()], [[], [false, '', '', false]]);
});

test('con doble clic, la inicial abre Configuración una vez y el botón del Chat lleva al Chat una vez, sin volver', (t) => {
  const { barra, pulsados } = montar(t, DE_TODO);
  const vueltas = [];
  dobleClic('abrir-configuracion');
  dobleClic('ir-al-chat');
  barra.ensenar('chat', 'Chat', { ...VOLVER, ir: () => vueltas.push('backlog') });
  dobleClic('ir-al-chat');
  assert.deepEqual([pulsados, vueltas], [['configuracion', 'chat'], ['backlog']]);
});
