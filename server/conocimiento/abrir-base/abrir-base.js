import { siaHeaders } from '../../shared/credentials.js';

export const crearAbrirBase = ({ createClient, fetch }) => {
  const clientes = new Map();
  return (base) => {
    const headers = siaHeaders(base.tokens, base.powerKey);
    const conexion = JSON.stringify([base.url, base.key, headers]);
    if (!clientes.has(conexion)) clientes.set(conexion, createClient(base.url, base.key, { global: { fetch, headers } }));
    return clientes.get(conexion);
  };
};
