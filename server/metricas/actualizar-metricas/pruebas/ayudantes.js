import { abrirMetricas, servirRuta } from '../../compartido/pruebas/ayudantes.js';
import { rutaActualizarMetricas } from '../rutas.js';

export const snowflakeFalso = (...tandas) => {
  const pedidas = [];
  return {
    pedidas,
    filas: async function* (sql, binds, { alSaberCuantas }) {
      pedidas.push(binds);
      const tanda = tandas.shift() ?? [];
      alSaberCuantas(tanda.length);
      for (const fila of tanda) {
        if (fila instanceof Error) throw fila;
        yield fila;
      }
    },
  };
};

export const jiraFalso = (conocidos, fallo) => {
  const pedidas = [];
  return {
    pedidas,
    tickets: async (claves, { alAvanzar, conHistorial }) => {
      pedidas.push(claves);
      pedidas.historial = [...(pedidas.historial || []), [...conHistorial].sort()];
      if (fallo) throw fallo;
      alAvanzar(claves.length);
      return { found: claves.filter((k) => conocidos[k]).map((k) => ({ key: k, moves: conHistorial.has(k) ? 0 : null, ...conocidos[k] })), missing: claves.filter((k) => !conocidos[k]) };
    },
  };
};

export const filasQueSeQuedan = (primera, alCerrar) => {
  let dada = false;
  return {
    [Symbol.asyncIterator]() { return this; },
    next: async () => {
      if (dada) return new Promise(() => {});
      dada = true;
      return { value: primera, done: false };
    },
    return: alCerrar,
  };
};

export const servirCon = async (t, snowflake) => servirRuta(t, rutaActualizarMetricas({ ...abrirMetricas(t), snowflake, jira: jiraFalso({}) }));

export const con = (t, snowflake, o = {}) => ({ ...abrirMetricas(t, o), snowflake, jira: o.jira ?? jiraFalso({}), ...o });
