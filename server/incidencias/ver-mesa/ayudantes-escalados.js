import { jiraKey } from '../../shared/jira.js';
import { breve } from '../compartido/breve.js';

export const esperando = (issues) => issues.filter((issue) => issue.status === 'PENDING').map((issue) => ({ issue, clave: jiraKey(issue.vendorTicket)?.key })).filter(({ clave }) => clave);

export const enlaceDe = (url, clave) => (url ? { url: `${url.replace(/\/+$/, '')}/browse/${clave}` } : {});

export const primeroLosResueltos = (escalado) => (escalado.jira.state === 'resolved' ? 0 : 1);

export const escalados = ({ issues, cogidas, estados, mesa, yo, url }) => {
  const quienLaTiene = new Map(cogidas.map((cogida) => [cogida.issue_id, cogida]));
  const enMiMesa = new Set(mesa.map((issue) => issue.id));
  return esperando(issues).map(({ issue, clave }) => {
    const cogida = quienLaTiene.get(issue.id);
    return {
      ...breve(issue),
      jira: { key: clave, state: 'open', ...estados.get(clave), ...enlaceDe(url, clave) },
      owner: cogida ? cogida.user_name : issue.assignee || '',
      mine: cogida ? cogida.user_id === yo.id : enMiMesa.has(issue.id),
    };
  }).sort((a, b) => primeroLosResueltos(a) - primeroLosResueltos(b) || a.modified.localeCompare(b.modified));
};
