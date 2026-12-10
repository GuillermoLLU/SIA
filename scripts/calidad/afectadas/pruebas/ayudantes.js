import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { proyectoCon } from '../../compartido/pruebas/ayudantes.js';
import { BASE, IDENTIDAD } from './constantes.js';

const git = (proyecto, ...argumentos) => spawnSync('git', [...IDENTIDAD, ...argumentos], { cwd: proyecto, encoding: 'utf8' });

export const repoConCambios = (t, { cambiar = {}, borrar = [] } = {}) => {
  const proyecto = proyectoCon(t, { ficheros: BASE });
  git(proyecto, 'init', '-q', '-b', 'base');
  git(proyecto, 'add', '-A');
  git(proyecto, 'commit', '-q', '-m', 'base');
  git(proyecto, 'checkout', '-q', '-b', 'cambio');
  for (const [fichero, contenido] of Object.entries(cambiar)) {
    fs.mkdirSync(path.dirname(path.join(proyecto, fichero)), { recursive: true });
    fs.writeFileSync(path.join(proyecto, fichero), contenido);
  }
  for (const carpeta of borrar) fs.rmSync(path.join(proyecto, carpeta), { recursive: true, force: true });
  git(proyecto, 'add', '-A');
  git(proyecto, 'commit', '-q', '-m', 'cambio');
  return proyecto;
};

export const salidas = (t) => ({
  normal: t.mock.method(console, 'log', () => {}),
  error: t.mock.method(console, 'error', () => {}),
});

export const textos = (espia) => espia.mock.calls.map((llamada) => llamada.arguments);

export const proyectoBase = (t) => proyectoCon(t, { ficheros: BASE });

export const argv = (base) => ['node', 'afectadas.js', ...(base === undefined ? [] : [base])];

export const formato = (base) => `Indica la rama o el commit base: letras, números, «_», «.», «/», «~», «^» y «-», sin empezar por «-», hasta 200 caracteres. Llegó ${JSON.stringify(base)}.`;
