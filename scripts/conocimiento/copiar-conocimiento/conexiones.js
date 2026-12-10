import { conexionDe } from './ayudantes-conexiones.js';

export const conexionesDe = (entorno) => {
  const origen = conexionDe(entorno, 'SRC_SUPABASE_URL', 'SRC_SUPABASE_KEY');
  const destino = conexionDe(entorno, 'SIA_SUPABASE_URL', 'SIA_SUPABASE_KEY');
  if (origen.url === destino.url) throw new Error('origen y destino son la misma base');
  return { origen, destino };
};
