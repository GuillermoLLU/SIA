import fs from 'node:fs';
import path from 'node:path';
import { baseDeTablasFalsa, carpetaTemporal } from '../../compartido/pruebas/ayudantes.js';
import { crearSincronizarSkills } from '../sincronizar-skills.js';
import { FICHEROS, PUBLICADAS } from './constantes.js';

const registro = (t) => {
  const lineas = [];
  for (const nivel of ['log', 'warn', 'error']) t.mock.method(console, nivel, (linea) => lineas.push([nivel, linea]));
  return lineas;
};

export const montar = (t, { skills = PUBLICADAS, ficheros = FICHEROS, fallos = [], sinEsquema = false } = {}) => {
  const raiz = carpetaTemporal(t);
  const { db } = baseDeTablasFalsa(t, { skills: structuredClone(skills), skill_files: structuredClone(ficheros) }, fallos);
  const ultimas = new Map();
  const lineas = registro(t);
  const sincronizar = crearSincronizarSkills({
    clientePara: () => db,
    necesitaEsquema: async () => sinEsquema,
    leerTodo: (consulta) => consulta(),
    renombrar: (texto) => texto.replace('ITX', 'SIA'),
    carpetaDe: (base) => path.join(raiz, base.id),
    ultimas,
  });
  return { sincronizar, ultimas, lineas, carpeta: path.join(raiz, 'p-1') };
};

export const enDisco = (carpeta) => (fs.existsSync(carpeta)
  ? fs.readdirSync(carpeta, { recursive: true, withFileTypes: true }).filter((entrada) => entrada.isFile()).map((entrada) => [path.relative(carpeta, path.join(entrada.parentPath, entrada.name)).replaceAll('\\', '/'), fs.readFileSync(path.join(entrada.parentPath, entrada.name), 'utf8')]).sort()
  : []);

export const ponerCopia = (carpeta) => {
  fs.mkdirSync(path.join(carpeta, 'vieja'), { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'vieja', 'SKILL.md'), 'vieja');
};
