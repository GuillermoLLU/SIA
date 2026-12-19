export const enlacesDe = (issues) => issues.flatMap((issue) => (issue.related || '').split('|').map((hija) => hija.trim()).filter(Boolean).map((hija) => ({ padre: issue.id, hija })));

export const raizDe = (id, enlaces) => enlaces.find((enlace) => enlace.hija === id)?.padre ?? id;

export const hijasDe = (padre, enlaces) => {
  const vistas = new Set();
  return enlaces.filter((enlace) => {
    if (enlace.padre !== padre || vistas.has(enlace.hija)) return false;
    vistas.add(enlace.hija);
    return true;
  });
};

export const nodo = (id, porId) => {
  const issue = porId.get(id);
  return issue ? { id, status: issue.status, center: issue.center, inPhoto: true } : { id, status: null, center: null, inPhoto: false };
};
