import { breve } from '../compartido/breve.js';
import { cola } from '../compartido/cola.js';
import { paraSusOrigenes } from '../compartido/origen.js';
import { cargarReglas, reglaPorId } from '../compartido/reglas.js';

export const verBacklog = async ({ foto, platform }, { user, accessToken }, pedida, ahora) => {
  const { taken, issues: todas } = foto.leer();
  const issues = paraSusOrigenes(todas, user.groups);
  const [cogidas, reglas] = await Promise.all([platform.rpc(accessToken, 'platform_issue_claims'), cargarReglas(platform, accessToken)]);
  const regla = reglaPorId(reglas, pedida);
  const porId = new Map(issues.map((issue) => [issue.id, issue]));
  return {
    taken,
    rule: regla.id,
    rules: reglas.map(({ id, label }) => ({ id, label })),
    issues: cola(issues, new Set(cogidas.map((cogida) => cogida.issue_id)), ahora, regla.criteria).map((id) => breve(porId.get(id))),
  };
};
