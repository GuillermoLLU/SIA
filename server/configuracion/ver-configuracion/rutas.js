import { json } from '../../shared/http.js';
import { cleanRemedy, cleanSnowflake } from '../../shared/personal-config.js';
import { vistaDelSandbox } from './ayudantes.js';

export const rutaVerConfiguracion = (almacen, version) => (req, res) => {
  const { jira, remedy, sandbox, github, snowflake } = almacen.read();
  return json(res, 200, { jira, remedy: cleanRemedy(remedy), sandbox: vistaDelSandbox(sandbox), github, snowflake: cleanSnowflake(snowflake), version });
};
