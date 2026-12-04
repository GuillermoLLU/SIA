import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { crearCarga } from '../carga.js';
import { crearCopia } from '../copia.js';
import { COLUMNAS_OBLIGATORIAS } from '../constantes.js';
import { crearRepositorio } from '../repositorio.js';
import { servir } from '../../../shared/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';

export const fsFalso = () => {
  const files = new Map(), ops = [];
  const p = (f) => f.replaceAll('\\', '/');
  return {
    files, ops,
    mkdirSync: (d) => ops.push(['mkdir', p(d)]),
    writeFileSync: (f, data) => { ops.push(['write', p(f)]); files.set(p(f), data); },
    renameSync: (a, b) => { ops.push(['rename', p(a), p(b)]); files.set(p(b), files.get(p(a))); files.delete(p(a)); },
    readFileSync: (f) => { if (!files.has(p(f))) throw new Error('ENOENT'); return files.get(p(f)); },
    rmSync: (f) => files.delete(p(f)),
    existsSync: () => true,
    readdirSync: (d) => [...files.keys()].filter((f) => f.startsWith(`${p(d)}/`)).map((f) => f.slice(p(d).length + 1)),
  };
};

export const repositorioFalso = (filas) => ({ primerAno: () => 2026, incidencias: () => filas[Symbol.iterator](), ticketsDeJira: () => new Map(), ultimaDeJira: () => null });

export const filaDeRemedy = (o) => ({ ...Object.fromEntries(COLUMNAS_OBLIGATORIAS.map((c) => [c, ''])), ...o });

export const AHORA = () => new Date('2026-10-14T08:00:00Z');

export const abrirMetricas = (t, { registrar = () => {} } = {}) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-metricas-'));
  const repositorio = crearRepositorio({ DatabaseSync, fichero: path.join(carpeta, 'incidencias.sqlite'), fs, ahora: AHORA });
  t.after(() => {
    repositorio.cerrar();
    fs.rmSync(carpeta, { recursive: true });
  });
  const copia = crearCopia({ repositorio, carpeta, fs, ahora: AHORA, registrar });
  return { carpeta, repositorio, copia, carga: crearCarga(), ahora: AHORA, registrar };
};

export const servirRuta = (t, ruta) => servir(t, (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  return ruta(req, res, url.pathname.split('/').filter(Boolean), QUIEN, url.searchParams);
});

export const csvDe = (...filas) => [COLUMNAS_OBLIGATORIAS.join(','), ...filas.map((fila) => COLUMNAS_OBLIGATORIAS.map((c) => `"${String(fila[c] ?? '').replaceAll('"', '""')}"`).join(','))].join('\n') + '\n';
