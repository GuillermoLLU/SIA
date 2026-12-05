import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BASES_FALSAS, DESTINO, ORDEN, ORIGEN } from './constantes.js';

export const lanzar = (t, { argumentos = [], origen, destino = {}, claveDelOrigen = ORIGEN.clave }) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-copia-'));
  t.after(() => fs.rmSync(carpeta, { recursive: true, force: true }));
  const estado = path.join(carpeta, 'estado.json');
  const { status, stdout, stderr } = spawnSync(process.execPath, ['--import', BASES_FALSAS, ORDEN, ...argumentos], {
    encoding: 'utf8',
    env: {
      ...process.env,
      SRC_SUPABASE_URL: ORIGEN.url,
      SRC_SUPABASE_KEY: claveDelOrigen,
      SIA_SUPABASE_URL: DESTINO.url,
      SIA_SUPABASE_KEY: DESTINO.clave,
      SIA_E2E_BASES: JSON.stringify({ origen: { ...ORIGEN, tablas: origen }, destino: { ...DESTINO, tablas: destino } }),
      SIA_E2E_ESTADO: estado,
    },
  });
  return { status, stdout, stderr, tablas: JSON.parse(fs.readFileSync(estado, 'utf8')) };
};
