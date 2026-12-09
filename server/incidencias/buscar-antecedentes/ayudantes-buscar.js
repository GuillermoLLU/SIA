import { conEstado } from '../../shared/con-estado.js';
import { filtrosDeBusqueda, nombresDeCentros, periodoDe, tarjetaDe } from '../compartido/ayudantes-relaciones.js';
import { NO_ESTA_EN_LA_FOTO } from '../compartido/constantes.js';
import { SIN_REMEDY } from '../compartido/constantes-relaciones.js';
import { losDelGrupo } from '../compartido/relaciones.js';
import { busquedaDeAntecedentes } from './ayudantes.js';

// Buscar antecedentes entre las resueltas y cerradas de Remedy del periodo pedido (days), con los filtros de la
// recurrencia, y los que ya tiene su grupo en Remedy ahora, para registrarlos (group: { parent, found })
export const buscarAntecedentes = async ({ foto, lectura }, id, consulta) => {
  await foto.alDia();
  const issue = foto.buscar(id);
  if (!issue) throw conEstado(404, NO_ESTA_EN_LA_FOTO);
  const dias = periodoDe(consulta.get('days'));
  const resueltas = await lectura.resueltas(dias);
  if (!resueltas) throw conEstado(409, SIN_REMEDY);
  const nombres = nombresDeCentros([...foto.leer().issues, ...resueltas]);
  const { root, found } = await losDelGrupo(lectura, id);
  return { ...busquedaDeAntecedentes(issue, resueltas, filtrosDeBusqueda(issue, consulta), dias, nombres), group: { parent: root || null, found: found.map(tarjetaDe(issue, nombres)) } };
};
