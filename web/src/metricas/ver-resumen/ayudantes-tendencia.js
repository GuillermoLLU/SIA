const frente = (a, b, alto) => {
  if (a === b) return '';
  return (a > b) === alto ? 'good' : 'bad';
};

const direccion = (v, anterior) => {
  if (anterior == null) return null;
  return v > anterior ? 'up' : v < anterior ? 'down' : 'eq';
};

const valorFrente = (v, { mejor, objetivo, referencia }) => {
  if (objetivo != null) return frente(v, objetivo, false);
  return referencia != null ? frente(v, referencia, mejor === 'high') : '';
};

export const tendenciaDelMes = (v, anterior, criterio) => {
  const dir = direccion(v, anterior);
  const cls = !dir || dir === 'eq' ? '' : (dir === 'up') === (criterio.mejor === 'high') ? 'good' : 'bad';
  return { dir, cls, value: valorFrente(v, criterio) };
};
