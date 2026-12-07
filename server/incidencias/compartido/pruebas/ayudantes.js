import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { servir } from '../../../shared/pruebas/ayudantes.js';
import { abrirBorradores } from '../borradores.js';
import { crearFoto } from '../foto.js';
import { BASE_DE_LA_ISSUE, FILA, FOTO_FIJA, QUIEN, TOMADA } from './constantes.js';

export const carpetaTemporal = (t) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-incidencias-'));
  t.after(() => fs.rmSync(carpeta, { recursive: true, force: true }));
  return carpeta;
};

export const issue = (id, cambios = {}) => ({ id, ...BASE_DE_LA_ISSUE, ...cambios });

export const fila = (cambios = {}) => ({ ...FILA, ...cambios });

export const fotoCon = (t, issues, taken = TOMADA) => {
  const fichero = path.join(carpetaTemporal(t), 'foto.json');
  fs.writeFileSync(fichero, JSON.stringify({ taken, issues }));
  return crearFoto(fichero);
};

export const plataformaFalsa = (respuestas = {}) => {
  const llamadas = [];
  const rpc = async (jwt, funcion, argumentos) => {
    llamadas.push([jwt, funcion, argumentos]);
    const respuesta = respuestas[funcion];
    return typeof respuesta === 'function' ? respuesta(argumentos) : respuesta;
  };
  return { rpc, llamadas };
};

export const servirComo = (t, ruta, quien = QUIEN) => servir(t, (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  return ruta(req, res, url.pathname.split('/').filter(Boolean), quien, url.searchParams);
});

export const borradoresEn = (t) => {
  const db = abrirBorradores(path.join(carpetaTemporal(t), 'borradores.sqlite'));
  t.after(() => db.close());
  return db;
};

export const desenlace = (promesa) => promesa.then(({ id }) => id, ({ status, message }) => [status, message]);

export const fotoFija = () => crearFoto(FOTO_FIJA);
