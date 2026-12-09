import { json } from '../../shared/http.js';
import { cleanSnowflake } from '../../shared/personal-config.js';

export const rutaVerConfiguracion = (almacen, version) => (req, res) => {
  const { jira, github, snowflake } = almacen.read();
  return json(res, 200, { jira, github, snowflake: cleanSnowflake(snowflake), version });
};
