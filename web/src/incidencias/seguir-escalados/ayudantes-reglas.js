const diasQuieta = (i, ahora) => Math.max(0, Math.floor((ahora - new Date(i.modified.replace(' ', 'T'))) / 86400000));

const nivel = (dias) => (dias >= 7 ? 'late' : dias >= 3 ? 'slow' : 'ok');

export const quietud = (i, ahora) => {
  const dias = diasQuieta(i, ahora);
  return { nivel: nivel(dias), texto: `${dias} ${dias === 1 ? 'día' : 'días'}` };
};

// Las que tienen el Jira resuelto no se cierran solas: salen las primeras, para establecer su diagnóstico y resolverlas
const conElJiraResuelto = (i) => i.jira?.state === 'resolved';
export const resueltasPrimero = (lista) => [...lista.filter(conElJiraResuelto), ...lista.filter((i) => !conElJiraResuelto(i))];

const conSuJira = (mias, escalados) => {
  const jira = new Map(escalados.map((e) => [e.id, e.jira]));
  return mias.map((i) => (jira.has(i.id) ? { ...i, jira: jira.get(i.id) } : i));
};

export const lasMias = (mias, escalados) => resueltasPrimero(conSuJira(mias, escalados));
