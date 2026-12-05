// /api/config: la config personal por la API, solo lo que la web lee y
// escribe (Jira, Remedy, claves de GitHub y usuario de Snowflake). Sesiones y candado no salen ni
// entran por aquí: cada cosa tiene su ruta. Es de cada persona: sin gate.
//   GET  → { jira, remedy, github, snowflake, version }
//   PUT  { jira?, remedy?, github?, snowflake? } → { ok }
//   POST /remedy/check → probar la conexión con Remedy con lo guardado (remedy/client.js) → { ok, user, url }
import { cleanGithub, cleanJira, cleanRemedy, cleanSnowflake } from './config.js';

export const configRoutes = (store, { json, readBody, version, remedy }) => async (req, res, rest = []) => {
  if (rest[0] === 'remedy' && rest[1] === 'check' && req.method === 'POST') {
    try { return json(res, 200, await remedy.check()); } catch (e) { return json(res, e.status || 503, { error: e.message }); }
  }
  if (rest.length) return json(res, 404, { error: 'no encontrado' });
  if (req.method === 'GET') {
    const { jira, remedy: remedyCfg, github, snowflake } = store.read();
    return json(res, 200, { jira, remedy: cleanRemedy(remedyCfg), github, snowflake: cleanSnowflake(snowflake), version });
  }
  if (req.method === 'PUT') {
    const body = await readBody(req);
    const changes = {};
    if (body.jira !== undefined) changes.jira = cleanJira(body.jira);
    if (body.remedy !== undefined) changes.remedy = cleanRemedy(body.remedy);
    if (body.github !== undefined) changes.github = cleanGithub(body.github);
    // Solo el usuario se cambia desde la pantalla: el rol y el warehouse se quedan tal como están en la configuración.
    if (body.snowflake !== undefined) {
      const current = store.read().snowflake || {};
      changes.snowflake = cleanSnowflake({ user: body.snowflake?.user, role: current.role, warehouse: current.warehouse });   // null: sin usuario
    }
    store.patch(changes);
    return json(res, 200, { ok: true });
  }
  return json(res, 404, { error: 'no encontrado' });
};
