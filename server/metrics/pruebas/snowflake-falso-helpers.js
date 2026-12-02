import fs from 'node:fs';

let conexiones = 0;
const escenario = () => JSON.parse(fs.readFileSync(process.env.SIA_E2E_SNOWFLAKE, 'utf8'));
const cuando = (fila) => fila.LASTMODIFIEDDATE || fila.REPORTEDDATE;

const visibles = (filas, sql, [suelo, segundo, tercero]) => {
  const desde = /COALESCE\(LASTMODIFIEDDATE/.test(sql) ? segundo : null;
  const hasta = desde ? tercero : segundo;
  return filas.filter((f) => f.REPORTEDDATE >= suelo && (!desde || cuando(f) >= desde) && (!hasta || f.REPORTEDDATE < hasta));
};

export const conexion = () => {
  const { esperas = [], siempre = 0, filas } = escenario();
  const espera = esperas[conexiones++] ?? siempre;
  return {
    connectAsync: () => new Promise((listo) => setTimeout(listo, espera)),
    execute: ({ sqlText, binds = [], complete }) => {
      const encontradas = binds.length ? visibles(filas, sqlText, binds) : [];
      complete(null, { getNumRows: () => encontradas.length });
      return { streamRows: async function* () { yield* encontradas.map((f) => ({ ...f })); } };
    },
    destroy: (hecho) => hecho(),
  };
};
