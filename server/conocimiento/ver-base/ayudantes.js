import { createClient } from '@supabase/supabase-js';
import { siaHeaders } from '../compartido/cabeceras.js';
import { permsFromRow } from '../compartido/perms.js';
import { huella } from '../compartido/huella.js';
import { NO_SE_LEEN_PROYECTOS } from './constantes.js';

const abrirBase = (acceso) => createClient(acceso.url, acceso.publishable_key, { global: { headers: siaHeaders(undefined, acceso.power_key) } });

const proyecto = (grupo) => ({ id: huella(grupo.token), name: grupo.name });

const leerProyectos = async (acceso) => {
  const base = abrirBase(acceso);
  const { data: estado, error } = await base.rpc('sia_status');
  if (error || !permsFromRow(estado.me)?.admin) return null;
  const grupos = await base.from('access_groups').select();
  return grupos.error ? null : grupos.data.map(proyecto).sort((a, b) => a.name.localeCompare(b.name, 'es'));
};

export const leerBase = async (platform, jwt) => {
  const [[base], accesos] = await Promise.all([platform.rpc(jwt, 'platform_list_bases'), platform.rpc(jwt, 'platform_base_access')]);
  if (!base) return null;
  const acceso = accesos.find((fila) => fila.id === base.id);
  if (!acceso) return { id: base.id, name: base.name, groups: null, groupsError: null };
  const groups = await leerProyectos(acceso);
  return { id: base.id, name: base.name, groups, groupsError: groups ? null : NO_SE_LEEN_PROYECTOS };
};
