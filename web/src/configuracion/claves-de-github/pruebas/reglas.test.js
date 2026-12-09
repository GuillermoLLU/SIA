import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternarClave, anadirClave, clavesDe, quitarClave, tapar } from '../ayudantes.js';
import { DOS } from './constantes.js';

test('el token nunca entero: principio y final, o puntos si es corto', () => {
  assert.deepEqual([tapar('ghp_abcdefghijklmnop'), tapar('abcdefghijkl'), tapar('abcdefghijklm'), tapar('')], ['ghp_abc…mnop', '••••', 'abcdefg…jklm', '••••']);
});

test('las claves guardadas; sin ellas, ninguna y ninguna activa', () => {
  assert.deepEqual([clavesDe({ github: DOS }), clavesDe({}), clavesDe({ github: { keys: 'x', activeId: '' } })], [DOS, { keys: [], activeId: null }, { keys: [], activeId: null }]);
});

test('añadir: vacía o repetida no entra; sin nombre, Clave N; la primera queda activa', () => {
  const ninguna = { keys: [], activeId: null }, una = anadirClave(ninguna, { name: '', token: ' tok1 ', id: 'a' });
  assert.deepEqual([anadirClave(ninguna, { name: 'x', token: '  ', id: 'a' }), una, anadirClave(una, { name: 'x', token: 'tok1', id: 'b' }), anadirClave(una, { name: ' Trabajo ', token: 'tok2', id: 'b' })], [
    { error: 'pega el token' }, { keys: [{ id: 'a', name: 'Clave 1', token: 'tok1' }], activeId: 'a', message: 'añadida: Clave 1 (activa) — aplica a los chats que abras a partir de ahora' },
    { error: 'esa clave ya está guardada' }, { keys: [{ id: 'a', name: 'Clave 1', token: 'tok1' }, { id: 'b', name: 'Trabajo', token: 'tok2' }], activeId: 'a', message: 'añadida: Trabajo' },
  ]);
});

test('el nombre admite como mucho 24 caracteres, sin contar los espacios de los lados', () => {
  const ninguna = { keys: [], activeId: null };
  assert.deepEqual([anadirClave(ninguna, { name: 'N'.repeat(25), token: 't', id: 'a' }), anadirClave(ninguna, { name: 'N'.repeat(24), token: 't', id: 'a' }).keys[0].name.length, anadirClave(ninguna, { name: ` ${'N'.repeat(24)} `, token: 't', id: 'a' }).keys[0].name.length],
    [{ error: 'el nombre admite como mucho 24 caracteres' }, 24, 24]);
});

test('quitar: si era la activa, no queda ninguna; activar otra, o desactivar la activa', () => {
  assert.deepEqual([quitarClave(DOS, 'a'), quitarClave(DOS, 'b').message, alternarClave(DOS, 'b'), alternarClave(DOS, 'a')], [
    { keys: [DOS.keys[1]], activeId: null, message: 'quitada: Trabajo — no queda ninguna activa' }, 'quitada: <b>Casa</b>',
    { keys: DOS.keys, activeId: 'b', message: 'activa: <b>Casa</b> — aplica a los chats que abras a partir de ahora' }, { keys: DOS.keys, activeId: null, message: 'sin clave activa — aplica a los chats que abras a partir de ahora' },
  ]);
});
