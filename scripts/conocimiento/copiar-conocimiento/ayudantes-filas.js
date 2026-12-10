export const elegidos = (proyectos, solo) => {
  const ajeno = solo.find((nombre) => !proyectos.some(({ name }) => name === nombre));
  if (ajeno !== undefined) throw new Error(`no hay ningún proyecto «${ajeno}» en el origen`);
  const quedan = solo.length ? proyectos.filter(({ name }) => solo.includes(name)) : proyectos;
  if (!quedan.length) throw new Error('no hay proyectos que copiar');
  return quedan;
};

export const bajo = (filas, padre, ids) => filas.filter((fila) => ids.has(fila[padre])).map((fila) => ({ ...fila, [padre]: ids.get(fila[padre]) }));
