import { json } from '../../shared/http.js';
import { cleanRemedy, cleanSnowflake } from '../../shared/personal-config.js';

export const rutaVerConfiguracion = (almacen, version) => (req, res) => {
  const { jira, remedy, github, snowflake } = almacen.read();
  return json(res, 200, { jira, remedy: cleanRemedy(remedy), github, snowflake: cleanSnowflake(snowflake), version });
};
