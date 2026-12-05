import { failed, json, readBody } from '../../shared/http.js';
import { escribirEnBorradores } from '../compartido/borradores.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { issueResoluble } from '../compartido/resoluble.js';
import { imagenDe } from './ayudantes.js';
import { anadirImagen } from './ayudantes-guardar.js';

export const rutaAdjuntarImagen = ({ foto, platform, borradores }) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const imagen = imagenDe(await readBody(req));
    await issueResoluble({ foto, platform }, quien, id);
    const { at, n } = escribirEnBorradores(borradores, (db) => anadirImagen(db, quien.user.id, id, imagen));
    return json(res, 200, { at, image: { n, name: imagen.name, type: imagen.type, size: imagen.data.length } });
  } catch (error) {
    return failed(json, res, error);
  }
};
