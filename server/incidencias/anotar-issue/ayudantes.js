import { conTexto } from '../compartido/con-texto.js';
import {
  ASIGNADA, CRITICA, DE_UNA_CRITICA, DELANTE, ETIQUETAS, MAX_NOTA, NOTA_LARGA, SIN_ETIQUETA, SIN_NOTA, SIN_VISIBILIDAD, SOLO_DE_SIA, SOLO_EN_UNA_CRITICA, VISIBILIDADES,
} from './constantes.js';

// la etiqueta escrita delante, como la guarda SIA: sin tildes y con un solo espacio
const etiquetaDelante = (body) => body.match(DELANTE)?.[1].toUpperCase().normalize('NFD').replaceAll(/[̀-ͯ]/g, '').replaceAll(/\s+/g, ' ');

const deSia = ([que, quien]) => `La nota de ${que} la deja ${quien}.`;

// issue: la de la foto, si está; incidente mayor y servicio restablecido solo valen en una crítica
export const problemaDeLaNota = ({ body, visibility = 'internal', tag }, issue) => {
  if (!conTexto(body)) return SIN_NOTA;
  if ([...body.trim()].length > MAX_NOTA) return NOTA_LARGA;
  if (!VISIBILIDADES.includes(visibility)) return SIN_VISIBILIDAD;
  const deSiaSola = SOLO_DE_SIA.get(tag) ?? SOLO_DE_SIA.get(etiquetaDelante(body));
  if (deSiaSola) return deSia(deSiaSola);
  if (tag && !ETIQUETAS.includes(tag)) return SIN_ETIQUETA;
  return DE_UNA_CRITICA.includes(tag) && issue && issue.priority !== CRITICA ? SOLO_EN_UNA_CRITICA : null;
};

export const notaNueva = ({ body, visibility = 'internal', tag }) => ({ p_body: body.trim(), p_visibility: visibility, p_tag: tag || null });

// La nota de trabajo de Remedy de una de SIA («[ETIQUETA] texto», interna o pública), o null si es privada: esa no sale
// de SIA
export const notaDeRemedy = ({ p_body: texto, p_visibility: visibilidad, p_tag: etiqueta }) => (visibilidad === 'private' ? null : {
  'Detailed Description': etiqueta ? `[${etiqueta}] ${texto}` : texto,
  'View Access': visibilidad === 'public' ? 'Public' : 'Internal',
});

// Empezar con la situación inicial → los cambios de Remedy, uno tras otro, o [] si no estaba Asignada. En curso es de
// alguien: si aún no tiene responsable en Remedy, primero pasa a quien empieza y después a En curso, para que el
// histórico lo cuente así
export const pasosParaEmpezar = (issue, nombre) => (issue.status === ASIGNADA ? [...(issue.assignee ? [] : [{ Assignee: nombre }]), { Status: 'In Progress' }] : []);
