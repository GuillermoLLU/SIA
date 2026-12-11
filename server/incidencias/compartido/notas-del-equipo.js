import { alMinuto } from './ayudantes-issue.js';
import { horaLocal } from './ayudantes-remedy.js';

// Las notas de SIA con etiqueta, internas o públicas, como notas de trabajo de Remedy («[ETIQUETA] texto», con su minuto
// local y su autor) y por orden con las de Remedy, para que Resolver y Escalar cuenten lo ya escrito en SIA y no solo lo
// de Remedy. Las privadas no cuentan: solo las ve quien las escribió. notas: como las da platform_issue_notes.
export const conLasDelEquipo = (issue, notas) => {
  const delEquipo = notas.filter((nota) => nota.tag && nota.visibility !== 'private')
    .map((nota) => ({ at: alMinuto(horaLocal(nota.edited_at || nota.created_at)), who: nota.author_name, text: `[${nota.tag}] ${nota.body}` }));
  return delEquipo.length ? { ...issue, worklog: [...issue.worklog, ...delEquipo].sort((a, b) => a.at.localeCompare(b.at)) } : issue;
};

// la issue con las notas del equipo de la base, con el JWT de quien llama
export const conSusNotas = async ({ platform }, { accessToken }, issue) => conLasDelEquipo(issue, await platform.rpc(accessToken, 'platform_issue_notes', { p_issue: issue.id }));
