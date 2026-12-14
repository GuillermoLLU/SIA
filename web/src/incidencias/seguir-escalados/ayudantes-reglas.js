export const sinResolver = (lista) => lista.filter((i) => i.jira?.state !== 'resolved');

const conSuJira = (mias, escalados) => {
  const jira = new Map(escalados.map((e) => [e.id, e.jira]));
  return mias.map((i) => (jira.has(i.id) ? { ...i, jira: jira.get(i.id) } : i));
};

export const lasMias = (mias, escalados) => sinResolver(conSuJira(mias, escalados));
