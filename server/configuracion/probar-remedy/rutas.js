import { json } from '../../shared/http.js';

// Probar la conexión con Remedy, con la que se usa (la del sandbox si está encendido): entrar y leer una incidencia
// (remedy/client.js, check) → { ok, user, url }, o su error con su estado (503 si no lo trae)
export const rutaProbarRemedy = (remedy) => async (req, res) => {
  try {
    return json(res, 200, await remedy.check());
  } catch (error) {
    return json(res, error.status || 503, { error: error.message });
  }
};
