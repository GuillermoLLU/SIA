import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BASE_FALSA, CLAVE_E2E, ORDEN, URL_E2E } from './constantes.js';

export const lanzar = (t, { argumentos, tablas, clave = CLAVE_E2E }) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-skills-'));
  t.after(() => fs.rmSync(carpeta, { recursive: true, force: true }));
  const estado = path.join(carpeta, 'estado.json');
  const { status, stdout, stderr } = spawnSync(process.execPath, ['--import', BASE_FALSA, ORDEN, ...argumentos], {
    encoding: 'utf8',
    env: { ...process.env, SIA_SUPABASE_URL: URL_E2E, SIA_SUPABASE_KEY: clave, SIA_E2E_BASE: JSON.stringify({ url: URL_E2E, clave: CLAVE_E2E, tablas }), SIA_E2E_ESTADO: estado },
  });
  return { status, stdout, stderr, tablas: JSON.parse(fs.readFileSync(estado, 'utf8')) };
};

export const baseQueApunta = (fallaEn = '') => {
  const pasos = [];
  const paso = async (...apunte) => {
    pasos.push(apunte);
    return { error: apunte.slice(0, 2).join(' ') === fallaEn ? { message: 'no deja' } : null };
  };
  const from = (tabla) => ({
    upsert: (fila) => paso(tabla, 'upsert', fila),
    delete: () => ({ eq: (columna, valor) => paso(tabla, 'delete', columna, valor) }),
    insert: (filas) => paso(tabla, 'insert', filas),
  });
  return { from, pasos };
};
