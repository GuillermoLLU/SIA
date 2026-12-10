import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { servir } from '../../../shared/pruebas/ayudantes.js';
import { abrirBorradores } from '../borradores.js';
import { crearFoto } from '../foto.js';
import { escrituraEnRemedy } from '../remedy.js';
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

// la base de borradores en una carpeta temporal: al acabar, primero se cierra y luego se borra la carpeta (en Windows,
// un fichero abierto no se puede borrar)
export const borradoresEn = (t) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-incidencias-'));
  const db = abrirBorradores(path.join(carpeta, 'borradores.sqlite'));
  t.after(() => {
    db.close();
    fs.rmSync(carpeta, { recursive: true, force: true });
  });
  return db;
};

// unas notas de trabajo («[ETIQUETA] texto») como notas internas del equipo, como las da platform_issue_notes
export const comoNotasDeSia = (worklog) => worklog.map(({ at, who, text }) => {
  const [, tag, body] = text.match(/^\[(.+?)\] (.*)$/);
  return { tag, body, visibility: 'internal', author_name: who, created_at: new Date(at.replace(' ', 'T')).toISOString(), edited_at: null };
});

export const desenlace =(promesa) => promesa.then(({ id }) => id, ({ status, message }) => [status, message]);

export const fotoFija = () => crearFoto(FOTO_FIJA);

// el cliente de Remedy (remedy/client.js) con su conexión y lo que responde cada formulario; apunta lo que se le pide y
// lo que se le escribe, y cada escritura falla con su error de fallos (updateIncident, addWorklog, relate), si lo tiene
export const remedyFalso = (formularios, conexion = { clave: 'http://remedy · ana' }, fallos = {}) => {
  const consultas = [];
  const escritas = [];
  const search = async (formulario, consulta) => {
    consultas.push([formulario, consulta]);
    const respuesta = formularios[formulario] ?? [];
    return typeof respuesta === 'function' ? respuesta() : respuesta;
  };
  const escribir = (como) => async (id, valores) => {
    if (fallos[como]) throw fallos[como];
    escritas.push([como, id, valores]);
  };
  return { consultas, escritas, connection: () => conexion.clave, search, updateIncident: escribir('updateIncident'), addWorklog: escribir('addWorklog'), relate: escribir('relate') };
};

// la escritura en Remedy de una foto, con el Remedy falso (sin conexión si la clave es null)
export const enRemedyFalso = (foto, clave = 'http://remedy · ana', fallos = {}) => {
  const remedy = remedyFalso({}, { clave }, fallos);
  return { remedy, enRemedy: escrituraEnRemedy(remedy, foto) };
};

// una foto que se pone al día al pedírselo: hasta entonces, sin nada; si falla, con ese fallo
export const fotoQueSePoneAlDia = (t, issues, fallo) => {
  const alDia = fotoCon(t, issues);
  let actual = fotoCon(t, []);
  return {
    leer: () => actual.leer(),
    buscar: (id) => actual.buscar(id),
    deRemedy: () => false,
    alDia: async () => {
      if (fallo) throw fallo;
      actual = alDia;
    },
  };
};

// Lo que se lee de Remedy al momento (lecturaDeRemedy, de remedy.js), falso: las relaciones de cada incidencia (id →
// { parent, children }; null, sin Remedy), unas incidencias (o el error con que falla) y las resueltas del periodo;
// apunta lo que se le pide
export const lecturaFalsa = ({ relaciones = {}, incidencias = [], resueltas = [] } = {}) => {
  const pedidas = [];
  const conRemedy = relaciones !== null;
  return {
    pedidas,
    relaciones: async (numeros) => {
      pedidas.push(['relaciones', numeros]);
      return conRemedy ? new Map(numeros.map((numero) => [numero, { parent: '', children: [], ...relaciones[numero] }])) : null;
    },
    incidencias: async (numeros) => {
      pedidas.push(['incidencias', numeros]);
      if (incidencias instanceof Error) throw incidencias;
      return new Map(incidencias.filter((i) => numeros.includes(i.id)).map((i) => [i.id, i]));
    },
    resueltas: async (dias) => {
      pedidas.push(['resueltas', dias]);
      return conRemedy ? resueltas : null;
    },
  };
};

// las relaciones de Remedy de unas incidencias (id → { parent, children }), como las da lecturaDeRemedy
export const relacionesDe = (lista = {}) => new Map(Object.entries(lista).map(([id, relacion]) => [id, { parent: '', children: [], ...relacion }]));

// una foto en memoria con esas issues, sin fichero: para las pruebas que corren también en la mutación (sin su t)
export const fotoEnMemoria = (issues) => ({ leer: () => ({ taken: null, issues }), buscar: (id) => issues.find((i) => i.id === id) ?? null });

// El Jira de los escalados (jira.js), falso: los tickets que tiene por clave (su detalle; un Error, falla), si está
// configurado, sus transiciones y lo que falla al comentar o transicionar; apunta lo que se le hace
export const jiraFalso = ({ tickets = {}, listo = true, transiciones = [], fallaAlComentar = null } = {}) => {
  const hechas = [];
  return {
    hechas,
    listo: () => listo,
    detalle: async (clave) => {
      const ticket = tickets[clave];
      if (ticket instanceof Error) throw ticket;
      return ticket ?? null;
    },
    comentar: async (clave, texto) => {
      if (fallaAlComentar) throw fallaAlComentar;
      hechas.push(['comentar', clave, texto]);
      return { id: '1' };
    },
    transiciones: async () => transiciones,
    transicionar: async (clave, id) => { hechas.push(['transicionar', clave, id]); },
  };
};
