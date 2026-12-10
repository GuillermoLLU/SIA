import { json, readBody } from '../../shared/http.js';
import { cambiaElSandbox, cambiosDe } from './ayudantes.js';

// alCambiarElSandbox(on): al encenderlo o apagarlo (la composición, para que el vigía mire ya los Jira del otro lado)
export const rutaGuardarConfiguracion = (almacen, alCambiarElSandbox = () => {}) => async (req, res) => {
  const guardada = almacen.read();
  const cambios = cambiosDe(await readBody(req), guardada.snowflake);
  almacen.patch(cambios);
  if (cambiaElSandbox(cambios, guardada.sandbox)) alCambiarElSandbox(cambios.sandbox.on);
  return json(res, 200, { ok: true });
};
