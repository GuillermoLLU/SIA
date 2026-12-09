import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaDeEditar } from '../edicion.js';
import { ANA, LUIS } from './constantes.js';

for (const [caso, nota, quien, ahora, problema] of [
  ['la propia, recién escrita', { author_id: ANA.id, created_at: '2026-10-29T10:00:00Z' }, ANA.id, '2026-10-29T12:00:00Z', null],
  ['la propia, justo a las 24 horas', { author_id: ANA.id, created_at: '2026-10-29T10:00:00Z' }, ANA.id, '2026-10-30T10:00:00Z', null],
  ['la propia, un instante después', { author_id: ANA.id, created_at: '2026-10-29T10:00:00Z' }, ANA.id, '2026-10-30T10:00:00.001Z', 'Una nota solo se puede editar durante las 24 horas siguientes a escribirla.'],
  ['la de otro', { author_id: LUIS.id, created_at: '2026-10-29T10:00:00Z' }, ANA.id, '2026-10-29T12:00:00Z', 'Solo puedes editar tus propias notas.'],
  ['una que no existe', undefined, ANA.id, '2026-10-29T12:00:00Z', 'Esa nota ya no existe.'],
]) {
  test(`editar ${caso}: ${problema ?? 'se puede'}`, () => assert.equal(problemaDeEditar(nota, quien, new Date(ahora)), problema));
}
