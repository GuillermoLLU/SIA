import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aTiempo, duracion, enCoger } from '../ayudantes-reglas.js';
import { historico } from './ayudantes-puras.js';

test('una duración en minutos, legible: hasta la hora en minutos, hasta el día en horas y después en días, redondeada', () => {
  assert.deepEqual([duracion(30.6), duracion(59.6)], ['31 min', '60 min']);
  assert.deepEqual([duracion(0), duracion(30.4), duracion(59.4), duracion(60), duracion(89), duracion(91), duracion(1439), duracion(1440), duracion(2159), duracion(2161)], ['0 min', '30 min', '59 min', '1 h', '1 h', '2 h', '24 h', '1 d', '1 d', '2 d']);
});

test('una duración negativa se queda en cero minutos; una enorme, en días', () => {
  assert.deepEqual([duracion(-5), duracion(-0.4), duracion(525600)], ['0 min', '0 min', '365 d']);
});

test('cogidas a tiempo: el porcentaje; sin medir (nulo o ausente), una raya', () => {
  assert.deepEqual([aTiempo(historico()), aTiempo(historico({ onTimePct: 0 })), aTiempo(historico({ onTimePct: 100 })), aTiempo(historico({ onTimePct: null })), aTiempo(historico({ onTimePct: undefined }))], ['80 %', '0 %', '100 %', '—', '—']);
});

test('tiempo medio en coger: su duración; sin medir (nulo o ausente), una raya', () => {
  assert.deepEqual([enCoger(historico()), enCoger(historico({ avgPickMin: 0 })), enCoger(historico({ avgPickMin: 3000 })), enCoger(historico({ avgPickMin: null })), enCoger(historico({ avgPickMin: undefined }))], ['2 h', '0 min', '2 d', '—', '—']);
});
