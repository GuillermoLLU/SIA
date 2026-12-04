import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { crearRepositorio } from '../repositorio.js';
import { COLUMNAS_OBLIGATORIAS } from '../constantes.js';
import { AHORA } from './ayudantes.js';

export const filaDelGrupo = (o = {}) => ({ ...Object.fromEntries(COLUMNAS_OBLIGATORIAS.map((c) => [c, ''])),
  INCIDENTNUMBER: 'INC1', ASSIGNEDGROUP: 'AYS SOPORTE', STATUS: 'ASSIGNED', REPORTEDDATE: '2026-03-01 09:00:00', LASTMODIFIEDDATE: '2026-03-01 10:00:00', ...o });

export const ficheros = (dir) => fs.readdirSync(dir).filter((f) => !/-(wal|shm)$/.test(f)).sort();

export const todas = (repo) => [...repo.incidencias()];

export const guardar = (repo, ...filas) => { const t = repo.empezar(); filas.forEach(t.guardar); return t.confirmar(); };

export const sitio = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-repo-')), fichero = path.join(dir, 'x.sqlite'), abiertos = [];
  const abrir = (reloj = AHORA) => { const repo = crearRepositorio({ DatabaseSync, fichero, fs, ahora: reloj }); abiertos.push(repo); return repo; };
  const sql = (consulta) => { const db = new DatabaseSync(fichero, { readOnly: true }); try { return db.prepare(consulta).all().map((r) => ({ ...r })); } finally { db.close(); } };
  return { dir, fichero, abrir, sql, fin: () => { abiertos.forEach((r) => { try { r.cerrar(); } catch { return; } }); fs.rmSync(dir, { recursive: true }); } };
};
