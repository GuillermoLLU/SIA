import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';
import { crearEncontrarCopilot } from '../encontrar-copilot.js';

test('da el primero del PATH que es un fichero', (t) => {
  const [una, otra, ultima] = [carpetaTemporal(t), carpetaTemporal(t), carpetaTemporal(t)];
  fs.mkdirSync(path.join(una, 'copilot'));
  for (const carpeta of [otra, ultima]) fs.writeFileSync(path.join(carpeta, 'copilot'), '');
  assert.equal(crearEncontrarCopilot({ isWin: false, env: { PATH: [una, otra, ultima].join(':') } })(), path.join(otra, 'copilot'));
});

test('si no está en ninguna, null', (t) => {
  assert.equal(crearEncontrarCopilot({ isWin: false, env: { PATH: carpetaTemporal(t) } })(), null);
});

test('si se instala después, lo encuentra sin reiniciar', (t) => {
  const carpeta = carpetaTemporal(t);
  const encontrar = crearEncontrarCopilot({ isWin: false, env: { PATH: carpeta } });
  encontrar();
  fs.writeFileSync(path.join(carpeta, 'copilot'), '');
  assert.equal(encontrar(), path.join(carpeta, 'copilot'));
});
