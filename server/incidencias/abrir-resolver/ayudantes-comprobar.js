import { conLasDelEquipo } from '../compartido/notas-del-equipo.js';
import { notasDelMetodo, ultimaDeCada } from '../compartido/notas-del-metodo.js';

export const corta = (cuando) => `${cuando.slice(8, 10)}/${cuando.slice(5, 7)} ${cuando.slice(11)}`;

export const desde = (nota, etiqueta) => (nota ? { value: nota.text, from: `${etiqueta.toLowerCase()} (${corta(nota.at)}, ${nota.who})` } : null);

export const comprobarResolver = (issue, delEquipo) => {
  const ultimas = ultimaDeCada(conLasDelEquipo(issue.worklog, delEquipo));
  const critica = issue.priority === 'CRITICAL';
  const notas = notasDelMetodo(critica, ['diagnosis', 'resolution', ...(critica ? ['restored'] : [])]).map(({ key, label }) => ({ key, label, note: ultimas[key] ?? null }));
  const faltan = notas.filter((nota) => !nota.note && nota.key !== 'resolution').map((nota) => nota.label);
  return {
    notes: notas,
    missing: faltan,
    draft: { what: desde(ultimas.diagnosis, 'Diagnóstico'), how: desde(ultimas.resolution, 'Resolución') },
    resolution: ultimas.resolution ?? null,
    warnings: issue.vendorTicket ? [`Tiene el ticket de proveedor ${issue.vendorTicket}: avisa de que se ha resuelto.`] : [],
  };
};
