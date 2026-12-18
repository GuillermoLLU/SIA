import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { servir } from '../../../shared/pruebas/ayudantes.js';
import { abrirBorradores } from '../borradores.js';
import { crearFoto } from '../foto.js';
import { BASE_DE_LA_ISSUE, FOTO_FIJA, QUIEN, TOMADA } from './constantes.js';

const carpetaNueva = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sia-incidencias-'));

const borrar = (carpeta) => fs.rmSync(carpeta, { recursive: true, force: true });

export const carpetaTemporal = (t) => {
  const carpeta = carpetaNueva();
  t.after(() => borrar(carpeta));
  return carpeta;
};

export const abrirEnCarpeta = (t, abrir) => {
  const carpeta = carpetaNueva();
  const db = abrir(carpeta);
  t.after(() => {
    db.close();
    borrar(carpeta);
  });
  return db;
};

export const issue = (id, cambios = {}) => ({ id, ...BASE_DE_LA_ISSUE, ...cambios });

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

export const borradoresEn = (t) => abrirEnCarpeta(t, (carpeta) => abrirBorradores(path.join(carpeta, 'borradores.sqlite')));

export const desenlace = (promesa) => promesa.then(({ id }) => id, ({ status, message }) => [status, message]);

export const fotoFija = () => crearFoto(FOTO_FIJA);

export const nombres = (lista) => lista.map(({ id }) => id);
