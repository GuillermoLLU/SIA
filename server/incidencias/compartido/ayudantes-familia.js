const claveDe = (padre, hija) => `${padre}>${hija}`;

export const enlacesDe = (issues, deSia) => {
  const anuladas = new Set(deSia.filter((fila) => fila.cut).map((fila) => claveDe(fila.parent_id, fila.child_id)));
  return [
    ...issues.flatMap((issue) => (issue.related || '').split('|').map((hija) => hija.trim()).filter(Boolean).filter((hija) => !anuladas.has(claveDe(issue.id, hija))).map((hija) => ({ padre: issue.id, hija, origen: 'remedy' }))),
    ...deSia.filter((fila) => !fila.cut).map((fila) => ({ padre: fila.parent_id, hija: fila.child_id, origen: 'sia' })),
  ];
};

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
