import { isUuid } from '../shared/ids.js';
import { failed } from '../shared/http.js';
import { keysWarning } from '../knowledge/person-keys.js';

export const usersRoutes = (users, { json, readBody, assignKnowledge, syncKeys, refreshProfile }) => async (req, res, [id], who) => {
  const jwt = who.accessToken;
  try {
    if (id && !isUuid(id)) return json(res, 404, { error: 'Ese usuario no existe.' });

    if (!id && req.method === 'GET') return json(res, 200, { users: await users.list(jwt) });
    if (!id && req.method === 'POST') {
      const { email, name, password, role, projects } = await readBody(req);
      const user = await users.create(jwt, { email, name, password, role });
      // los proyectos elegidos en el alta; la persona ya existe: si algo
      // falla se avisa, no se deshace el alta
      let assignError = null;
      if (Array.isArray(projects) && projects.length) {
        try { await assignKnowledge(jwt, user.id, projects); } catch (e) { assignError = e.message; }
      }
      const keys = keysWarning(await syncKeys(jwt, user.id));
      return json(res, 200, { user, ...(assignError ? { warning: `Creada, pero no se pudo asignar su conocimiento: ${assignError}` } : keys) });
    }
    if (id && req.method === 'PUT') {
      const { name, role, views, rule, active, password } = await readBody(req);
      await users.update(jwt, id, { name, role, views, rule, active, password });
      if (id === who.user.id) refreshProfile(who.token); // su propio nombre: que se vea ya
      const access = role !== undefined || views !== undefined || active !== undefined;
      return json(res, 200, { ok: true, ...(access ? keysWarning(await syncKeys(jwt, id)) : {}) });
    }
    if (id && req.method === 'DELETE') {
      await syncKeys(jwt, id, { drop: true }); // sus claves fuera de las bases antes de que deje de existir
      await users.remove(jwt, id);
      return json(res, 200, { ok: true });
    }
    return json(res, 404, { error: 'no encontrado' });
  } catch (e) {
    return failed(json, res, e);
  }
};
