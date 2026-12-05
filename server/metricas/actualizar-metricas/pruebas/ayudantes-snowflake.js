import { Readable } from 'node:stream';
import { crearSnowflake } from '../snowflake.js';
import { CONFIG } from './constantes.js';

const filasQueFallan = (fallo) => Readable.from((async function* () { throw fallo; })());

const ejecutarFalso = (log, { rows = [], queryError }) => ({ sqlText, binds, streamResult, fetchAsString, complete }) => {
  log.sql.push(sqlText);
  if (!streamResult) return complete(null);
  Object.assign(log, { binds, fetchAsString });
  if (queryError) return { streamRows: () => filasQueFallan(queryError) };
  complete(null, { getNumRows: () => rows.length });
  return { streamRows: () => Readable.from(rows) };
};

const conexionFalsa = (log, opciones) => ({
  connectAsync: async () => {
    if (opciones.connectError) throw opciones.connectError;
  },
  execute: ejecutarFalso(log, opciones),
  destroy: (alCerrar) => {
    log.destroyed++;
    alCerrar();
  },
});

export const sdkFalso = (opciones = {}) => {
  const log = { sql: [], destroyed: 0 };
  const createConnection = (opts) => {
    log.opts = opts;
    return conexionFalsa(log, opciones);
  };
  return { sdk: { configure: () => {}, createConnection }, log };
};

export const todas = async (it) => { const out = []; for await (const r of it) out.push(r); return out; };

export const crear = (o = {}) => crearSnowflake({ cargarConector: async () => sdkFalso().sdk, configuracion: () => CONFIG, ayudaDeCertificados: '', releerCertificados: async () => {}, enLaVpn: async () => true, registrar: () => {}, ...o });
