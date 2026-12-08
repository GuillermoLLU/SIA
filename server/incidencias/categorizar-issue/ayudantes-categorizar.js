import { conEstado } from '../../shared/con-estado.js';
import { catalogoPara } from '../compartido/ayudantes-categorizacion.js';
import { issueMia } from '../compartido/ayudantes-mia.js';
import { categorizacionLimpia, valoresDeRemedy } from './ayudantes.js';
import { SIN_REMEDY } from './constantes.js';

// Guardar en Remedy el título y la categorización de una issue mía, comprobados contra el catálogo de su tipo de ticket
export const categorizarIssue = async ({ foto, platform, catalogos, enRemedy }, quien, id, cuerpo) => {
  const campos = categorizacionLimpia(cuerpo);
  const issue = await issueMia({ foto, platform }, quien, id, 'categorizar');
  const catalogo = await catalogos();
  if (!catalogo) throw conEstado(409, SIN_REMEDY);
  await enRemedy.cambiar(id, valoresDeRemedy(campos, catalogoPara(catalogo, issue.serviceType), issue.summary));
};
