import { failed, json } from '../../shared/http.js';
import { tipoDe } from './ayudantes.js';
import { leerAdjunto } from './ayudantes-disco.js';
import { NO_ENCONTRADO, SIN_GUIONES } from './constantes.js';

export const rutaVerAdjunto = (carpeta) => (req, res, [nombre]) => {
  try {
    const contenido = leerAdjunto(carpeta, nombre);
    if (contenido === null) return json(res, 404, { error: NO_ENCONTRADO });
    res.writeHead(200, { 'Content-Type': tipoDe(nombre), ...SIN_GUIONES });
    return res.end(contenido);
  } catch (error) {
    return failed(json, res, error);
  }
};
