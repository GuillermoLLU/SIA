import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as dormir } from 'node:timers/promises';
import { FICHERO_DE_MUTANTES, LIMITE_DE_UN_CASO_MS, MARCA, REGISTRO } from './constantes.js';
import { aplicar, resumen } from './mutante.js';

const ficherosDe = (carpeta, cwd) => fs.globSync(`${carpeta}/**/${FICHERO_DE_MUTANTES}`, { cwd }).sort().map((relativo) => path.join(cwd, relativo));

const agotar = async (signal) => {
  await dormir(LIMITE_DE_UN_CASO_MS, undefined, { signal });
  throw new Error('no termina');
};

const hacer = async (caso) => {
  const cierre = new AbortController();
  try {
    await Promise.race([caso(), agotar(cierre.signal)]);
  } finally {
    cierre.abort();
  }
};

const fallan = async (marca, pruebas) => {
  for (const prueba of pruebas) await import(`${prueba}?${MARCA}=${marca}`);
  const { casos } = await import(`${REGISTRO}?${MARCA}=${marca}`);
  try {
    for (const caso of casos) await hacer(caso);
    return false;
  } catch {
    return true;
  }
};

const direccion = (fichero, relativa) => new URL(relativa, pathToFileURL(fichero)).href;

const comprobarSinMutar = async (fichero, pruebas) => {
  if (await fallan(randomUUID(), pruebas)) throw new Error(`Las unitarias a las que apunta ${fichero} fallan sin mutar nada.`);
};

const sobrevive = async (mutante, fichero, mutantes) => {
  const url = direccion(fichero, mutante.fichero);
  const marca = randomUUID();
  mutantes.set(marca, { url, fuente: aplicar(fs.readFileSync(fileURLToPath(url), 'utf8'), mutante) });
  return !await fallan(marca, mutante.pruebas.map((prueba) => direccion(fichero, prueba)));
};

const probarFichero = async (fichero, mutantes) => {
  const { MUTANTES } = await import(pathToFileURL(fichero).href);
  await comprobarSinMutar(fichero, [...new Set(MUTANTES.flatMap(({ pruebas }) => pruebas))].map((prueba) => direccion(fichero, prueba)));
  const vivos = [];
  for (const mutante of MUTANTES) if (await sobrevive(mutante, fichero, mutantes)) vivos.push(mutante);
  return { vivos, total: MUTANTES.length };
};

const carpetaDe = (fichero, cwd) => path.relative(cwd, fichero).slice(0, -FICHERO_DE_MUTANTES.length - 1);

export const probarCarpetas = async (carpetas, cwd, mutantes) => {
  let vivos = 0;
  for (const fichero of carpetas.flatMap((carpeta) => ficherosDe(carpeta, cwd))) {
    const probado = await probarFichero(fichero, mutantes);
    vivos += probado.vivos.length;
    for (const linea of resumen(carpetaDe(fichero, cwd), probado.vivos, probado.total)) console.log(linea);
  }
  return vivos;
};
