const dosCifras = (n) => String(n).padStart(2, '0');

export const cuando = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)} ${s.slice(11, 16)}`;

export const cuandoIso = (iso) => {
  const fecha = new Date(iso);
  return `${dosCifras(fecha.getDate())}/${dosCifras(fecha.getMonth() + 1)} ${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`;
};

export const cuandoFrenteAHoy = (iso, ahora) => {
  const d = new Date(iso);
  const hora = `${dosCifras(d.getHours())}:${dosCifras(d.getMinutes())}`;
  if (d.toDateString() === ahora.toDateString()) return `HOY ${hora}`;
  return `${dosCifras(d.getDate())}/${dosCifras(d.getMonth() + 1)}${d.getFullYear() !== ahora.getFullYear() ? `/${d.getFullYear()}` : ''} ${hora}`;
};

const diasQuieta = (i, ahora) => Math.max(0, Math.floor((ahora - new Date(i.modified.replace(' ', 'T'))) / 86400000));

const nivel = (dias) => (dias >= 7 ? 'late' : dias >= 3 ? 'slow' : 'ok');

export const quietud = (i, ahora) => {
  const dias = diasQuieta(i, ahora);
  return { nivel: nivel(dias), texto: `${dias} ${dias === 1 ? 'día' : 'días'}` };
};

const sinResolver = (lista) => lista.filter((i) => i.jira?.state !== 'resolved');

const conSuJira = (mias, escalados) => {
  const jira = new Map(escalados.map((e) => [e.id, e.jira]));
  return mias.map((i) => (jira.has(i.id) ? { ...i, jira: jira.get(i.id) } : i));
};

export const lasMias = (mias, escalados) => sinResolver(conSuJira(mias, escalados));

export const lasDelEquipo = (escalados) => sinResolver(escalados);
