const diasQuieta = (i, ahora) => Math.max(0, Math.floor((ahora - new Date(i.modified.replace(' ', 'T'))) / 86400000));

const nivel = (dias) => (dias >= 7 ? 'late' : dias >= 3 ? 'slow' : 'ok');

export const quietud = (i, ahora) => {
  const dias = diasQuieta(i, ahora);
  return { nivel: nivel(dias), texto: `${dias} ${dias === 1 ? 'día' : 'días'}` };
};

export const sinResolver = (lista) => lista.filter((i) => i.jira?.state !== 'resolved');

const conSuJira = (mias, escalados) => {
  const jira = new Map(escalados.map((e) => [e.id, e.jira]));
  return mias.map((i) => (jira.has(i.id) ? { ...i, jira: jira.get(i.id) } : i));
};

export const lasMias = (mias, escalados) => sinResolver(conSuJira(mias, escalados));
