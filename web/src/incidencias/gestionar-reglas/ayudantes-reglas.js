export const conCriterio = (regla, id) => (regla.criteria.includes(id) ? regla : { ...regla, criteria: [...regla.criteria, id] });

export const sinCriterio = (regla, id) => ({ ...regla, criteria: regla.criteria.filter((otro) => otro !== id) });

export const colocarCriterio = (regla, id, puesto) => {
  const resto = regla.criteria.filter((otro) => otro !== id);
  const en = Math.max(0, Math.min(puesto, resto.length));
  return { ...regla, criteria: [...resto.slice(0, en), id, ...resto.slice(en)] };
};

export const disponibles = (catalogo, regla) => catalogo.filter((criterio) => !regla.criteria.includes(criterio.id));

export const etiquetaDe = (catalogo, id) => catalogo.find((criterio) => criterio.id === id)?.label || id;

export const borradorDe = (regla) => ({ id: regla.id, name: regla.label, criteria: [...regla.criteria] });

export const hayCambios = (actual, borrador) => {
  if (!actual) return /\S/.test(borrador.name) || borrador.criteria.length > 0;
  const guardada = borradorDe(actual);
  return borrador.name !== guardada.name || borrador.criteria.join() !== guardada.criteria.join();
};

export const guardarApagado = ({ actual, ocupado }, cambiada) => ocupado || (actual !== null && !cambiada);

export const puestoEn = (mitades, y) => {
  const puesto = mitades.findIndex((mitad) => y < mitad);
  return puesto < 0 ? mitades.length : puesto;
};
