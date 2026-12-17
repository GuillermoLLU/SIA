import { escaladoDe } from './ayudantes-reglas.js';
import { AVISO_DEL_WAR_ROOM } from './constantes.js';

export const reasignarEl = (v, id) => v.asistentes.reasignacion.abrir(escaladoDe(id, v.laMesa(), v.laIssue()), v.alCerrar);

export const traspasarVariasEn = (v) => v.asistentes.varias.abrir(v.laMesa(), v.alCerrar);

export const abridores = {
  resolve: (v, i) => v.asistentes.resolver.abrir(i.id, i.link, v.alCerrar),
  escalate: (v, i) => v.asistentes.escalador.abrir(i, i.link, v.alEscape),
  split: (v, i) => v.asistentes.divisor.abrir(i, v.alCerrar),
  call: (v, i) => v.asistentes.llamada.abrir(i.id, v.entradasDeSeguimiento(), i.notes, v.alCerrar),
  contact: (v, i) => v.asistentes.contacto.abrir(i.id, v.alCerrar),
  transfer: (v, i) => v.asistentes.traspaso.abrir(i, v.alCerrar),
  priority: (v, i) => v.asistentes.criticidad.abrir(i, v.alCerrar),
  chase: (v, i) => v.asistentes.reclamacion.abrir(i, v.alCerrar),
  recurrence: (v, i) => v.asistentes.recurrencia.abrir(i, v.alCerrar),
  'recurrence-add': (v, i) => v.asistentes.anadirAlGrupo.abrir(i, v.alCerrar, 2),
  'recurrence-add-background': (v, i) => v.asistentes.anadirAlGrupo.abrir(i, v.alCerrar, 3),
  reassign: (v, i) => reasignarEl(v, i.id),
  warroom: (v) => v.avisar(AVISO_DEL_WAR_ROOM),
};
