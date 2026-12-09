import { conEstado } from '../../shared/con-estado.js';
import { jiraKey } from '../../shared/jira.js';
import { comentarioDeCierre, diagnosticoDelJira } from '../compartido/ayudantes-escalados.js';
import { NO_ESTA_EN_LA_FOTO } from '../compartido/constantes.js';
import { detalleOPorQue, enlaceAlTicket } from '../compartido/detalle-de-jira.js';
import { SIN_JIRA } from './constantes.js';

// Su escalado (el primer Jira de su número de proveedor), con su detalle de ahora, para establecer el diagnóstico o
// reabrirlo → { key, jira, jiraError?, url, diagnosis: el que se propone (con su comentario de cierre), closing: el
// comentario de cierre (el último del Jira) }
export const verJiraDeLaIssue = async (piezas, id) => {
  await piezas.foto.alDia();
  const issue = piezas.foto.buscar(id);
  if (!issue) throw conEstado(404, NO_ESTA_EN_LA_FOTO);
  const clave = jiraKey(issue.vendorTicket)?.key;
  if (!clave) throw conEstado(404, SIN_JIRA);
  const { jira, jiraError } = await detalleOPorQue(piezas.jira, clave);
  return { key: clave, jira, ...(jiraError ? { jiraError } : {}), url: enlaceAlTicket(piezas.jiraBase(), clave), diagnosis: diagnosticoDelJira(jira, clave), closing: comentarioDeCierre(jira) };
};
