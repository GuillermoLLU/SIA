import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tarjetaHtml } from '../ayudantes-vista.js';
import { FILA } from './constantes.js';

test('viva, lleva su icono, su título y sus botones: el primero, el principal', () => {
  const html = tarjetaHtml(FILA);
  assert.match(html, /^<div class="cv-auth" data-marca="aviso-sin-sesion"><span class="cv-auth-ico"><svg[^>]*><path d="M15 3/);
  assert.match(html, /<div class="cv-auth-title">Copilot no tiene sesión iniciada<\/div><p>Inicia sesión.*a Copilot\.<\/p><div class="cv-auth-actions"><button type="button" class="cv-auth-main" data-marca="entrar-en-el-aviso" data-sesion="entrar">Iniciar sesión<\/button><button type="button" class="cv-auth-link" data-marca="comprobar-en-el-aviso" data-sesion="comprobar">Ya la he iniciado<\/button><\/div><\/div>$/);
});

test('si la hay en el equipo, lleva lo que dijo Copilot', () => {
  assert.match(tarjetaHtml({ ...FILA, estado: 'logged' }), /Copilot no ha podido usar tu sesión<\/div>.*<\/div><small class="cv-auth-detail">Copilot dice: Not &lt;b&gt;<\/small><\/div>$/);
});

test('ya con sesión y sin nada que reenviar, no lleva botones', () => {
  assert.match(tarjetaHtml({ ...FILA, estado: 'ready', reenviable: null }), /Sesión de Copilot iniciada<\/div><p>Ya puedes escribir\.<\/p><\/div>$/);
});

for (const [estado, texto] of [['needed', 'Copilot no tenía sesión iniciada.'], ['logged', 'Copilot no tenía sesión iniciada.'], ['ready', 'Sesión de Copilot iniciada.']]) {
  test(`pasada y ${estado}, queda en una línea`, () => assert.equal(tarjetaHtml({ ...FILA, estado, viva: false }), `<div class="cv-auth past" data-marca="aviso-pasado"><span>${texto}</span></div>`));
}
