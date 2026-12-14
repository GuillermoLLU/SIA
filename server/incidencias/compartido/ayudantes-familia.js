export const enlacesDe = (issues, deSia) => [
  ...issues.flatMap((issue) => (issue.related || '').split('|').map((hija) => hija.trim()).filter(Boolean).map((hija) => ({ padre: issue.id, hija, origen: 'remedy' }))),
  ...deSia.map((fila) => ({ padre: fila.parent_id, hija: fila.child_id, origen: 'sia' })),
];

export const padreDe = (id, enlaces) => {
  const comoHija = enlaces.find((enlace) => enlace.hija === id);
  if (comoHija) return comoHija.padre;
  return enlaces.some((enlace) => enlace.padre === id) ? id : null;
};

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
