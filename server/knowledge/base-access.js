import { siaHeaders } from '../shared/credentials.js';
import { permsFromRow } from '../shared/perms.js';

export const createBaseAccess = ({ createClient, fetch }) => {
  const db = ({ url, key, powerKey }) => createClient(url, key, { global: { fetch, headers: siaHeaders([], powerKey) }, auth: { persistSession: false } });

  // Antes de leer los grupos, la base dice qué abre esa clave (sia_status):
  // tiene que abrir la Administración. Si no, no da error, solo una lista vacía.
  const readGroups = async (conn) => {
    const c = db(conn);
    const { data: status, error: e1 } = await c.rpc('sia_status');
    if (e1 || !permsFromRow(status?.me)?.admin) throw new Error('esa clave de poder no abre la Administración de la base');
    const { data, error } = await c.from('access_groups').select('token, name').order('name');
    if (error) throw new Error(error.message);
    return data || [];
  };

  return { readGroups };
};
