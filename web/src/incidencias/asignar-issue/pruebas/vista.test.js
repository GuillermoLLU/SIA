import { test } from 'node:test';
import assert from 'node:assert/strict';
import { errorHtml, formularioHtml } from '../ayudantes-vista.js';
import { opciones } from './ayudantes-puras.js';
import { EQUIPO, SGA, SISU } from './constantes.js';

test('el selector solo ofrece a quien tiene el conocimiento del origen de la issue (o a quien no dice sus proyectos)', () => {
  assert.deepEqual([opciones(formularioHtml({ equipo: EQUIPO, ocupada: false, issue: SGA })), opciones(formularioHtml({ equipo: EQUIPO, ocupada: false, issue: SISU }))], [['u-ana', 'u-eva'], ['u-luis', 'u-eva']]);
});

test('sin nadie con ese conocimiento, el selector se apaga y dice de qué origen falta', () => {
  const html = formularioHtml({ equipo: [EQUIPO[0]], ocupada: false, issue: SISU });
  assert.deepEqual([opciones(html), html.includes('Nadie con el conocimiento de SISU'), html.includes('data-pick-btn aria-haspopup="listbox" aria-expanded="false" disabled')], [[], true, true]);
});

test('mientras asigna, Asignar se apaga y dice «Asignando…»; si no, está encendido', () => {
  const asignando = formularioHtml({ equipo: EQUIPO, ocupada: true, issue: SGA });
  const libre = formularioHtml({ equipo: EQUIPO, ocupada: false, issue: SGA });
  assert.deepEqual([asignando.includes('<button type="submit" class="lab-btn primary" disabled>Asignando…</button>'), libre.includes('<button type="submit" class="lab-btn primary" >Asignar</button>')], [true, true]);
});

test('con el equipo vacío, el selector se apaga y dice que no hay nadie con el conocimiento del origen', () => {
  const html = formularioHtml({ equipo: [], ocupada: false, issue: SGA });
  assert.deepEqual([opciones(html), html.includes('Nadie con el conocimiento de SGA'), html.includes('aria-expanded="false" disabled')], [[], true, true]);
});

test('el error se enseña escapado con su marca; sin error, nada', () => {
  assert.deepEqual([errorHtml('No <vale>'), errorHtml(null), errorHtml('')], ['<p class="bl-err" data-marca="error-de-asignar">No &lt;vale&gt;</p>', '', '']);
});
