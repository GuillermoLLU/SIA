import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { CARACTERES } from '../compartido/constantes.js';
import { RAICES } from './constantes.js';

export const featureDe = (fichero) => {
  const raiz = RAICES.find((candidata) => fichero.startsWith(`${candidata}/`));
  if (!raiz) return null;
  const [dominio, feature, ...dentro] = fichero.slice(raiz.length + 1).split('/');
  return dentro.length ? { dominio: `${raiz}/${dominio}`, carpeta: `${raiz}/${dominio}/${feature}` } : null;
};

export const esFeatureMigrada = ({ dominio, carpeta }, cwd) => CARACTERES.test(carpeta)
  && fs.existsSync(path.join(cwd, dominio, 'README.md'))
  && fs.statSync(path.join(cwd, carpeta), { throwIfNoEntry: false })?.isDirectory() === true;

export const ficherosCambiados = (base, cwd) => {
  const diferencia = spawnSync('git', ['diff', '--name-only', `${base}...HEAD`], { cwd, encoding: 'utf8' });
  if (diferencia.status !== 0) throw new Error(`No se puede comparar con la rama base ${JSON.stringify(base)}.`);
  return diferencia.stdout.split('\n');
};
