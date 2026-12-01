import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const proyectoCon = (t, { carpetas = [], ficheros = {} } = {}) => {
  const proyecto = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-calidad-'));
  t.after(() => fs.rmSync(proyecto, { recursive: true, force: true }));
  for (const carpeta of carpetas) fs.mkdirSync(path.join(proyecto, carpeta), { recursive: true });
  for (const [fichero, contenido] of Object.entries(ficheros)) {
    fs.mkdirSync(path.dirname(path.join(proyecto, fichero)), { recursive: true });
    fs.writeFileSync(path.join(proyecto, fichero), contenido);
  }
  return proyecto;
};

export const entornoSinContexto = () => {
  const entorno = { ...process.env };
  delete entorno.NODE_TEST_CONTEXT;
  return entorno;
};

export const lanzar = (orden, proyecto, carpetas) => spawnSync(process.execPath, [orden, ...carpetas], { cwd: proyecto, env: entornoSinContexto(), encoding: 'utf8' });

export const carpetasNumeradas = (cuantas) => Array.from({ length: cuantas }, (_, i) => `c${i}`);

export const noValida = (carpeta) => `La carpeta ${JSON.stringify(carpeta)} no es válida: solo letras, números, «_», «-», «.» y «/», hasta 200 caracteres.`;

export const fuera = (carpeta) => `La carpeta ${JSON.stringify(carpeta)} queda fuera del proyecto.`;

export const noExiste = (carpeta) => `La carpeta ${JSON.stringify(carpeta)} no existe.`;
