import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destinos, primeraVista, puedeVer, vistasDe } from '../ayudantes-vistas.js';
import { DE_EQUIPO, NINGUNA, SIN_VISTAS, SOLO_CHAT, TODAS } from './constantes.js';

test('las vistas de cada persona; sin ninguna, nada', () => {
  assert.deepEqual([vistasDe(TODAS), vistasDe(SIN_VISTAS), vistasDe(NINGUNA)], [['issues', 'backlog', 'metrics', 'chat'], [], []]);
  assert.deepEqual([puedeVer(TODAS, 'metrics'), puedeVer(TODAS, 'lab'), puedeVer(SIN_VISTAS, 'chat'), puedeVer(TODAS, '')], [true, false, false, false]);
});

test('a dónde lleva el dock, en su orden: la mesa, el Backlog y Métricas; nada más', () => {
  assert.deepEqual([destinos(TODAS), destinos(DE_EQUIPO), destinos(SOLO_CHAT), destinos(SIN_VISTAS)], [['issues', 'backlog', 'metrics'], ['backlog'], [], []]);
});

test('con qué vista se abre: la primera del dock; sin ninguna, el Chat; sin Chat, el aviso de que no tiene vistas', () => {
  assert.deepEqual([primeraVista(TODAS), primeraVista(DE_EQUIPO), primeraVista(SOLO_CHAT), primeraVista(SIN_VISTAS)], ['issues', 'backlog', 'chat', 'none']);
});
