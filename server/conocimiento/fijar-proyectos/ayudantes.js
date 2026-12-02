import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { siaHeaders } from '../../shared/credentials.js';
import { permsFromRow } from '../../shared/perms.js';

const abrirBase = (acceso) => createClient(acceso.url, acceso.publishable_key, { global: { headers: siaHeaders(undefined, acceso.power_key) } });

const huella = (token) => createHash('sha256').update(token).digest('hex');

const leerGrupos = async (acceso) => {
  const base = abrirBase(acceso);
  const { data: estado, error } = await base.rpc('sia_status');
  if (error || !permsFromRow(estado.me)?.admin) return null;
  const grupos = await base.from('access_groups').select();
  return grupos.error ? null : new Map(grupos.data.map((grupo) => [huella(grupo.token), { name: grupo.name, token: grupo.token }]));
};

export const gruposDeLaBase = async (platform, jwt) => {
  const [[base], accesos] = await Promise.all([platform.rpc(jwt, 'platform_list_bases'), platform.rpc(jwt, 'platform_base_access')]);
  const acceso = base && accesos.find((fila) => fila.id === base.id);
  return acceso && { baseId: base.id, grupos: await leerGrupos(acceso) };
};

export const conEstado = (status, mensaje) => Object.assign(new Error(mensaje), { status });
