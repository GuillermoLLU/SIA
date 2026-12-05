export const proyectosDe = (concesiones) => {
  const proyectos = concesiones.map((concesion) => concesion.projects).filter(Boolean);
  return [...new Map(proyectos.map(({ id, name }) => [id, name]))].map(([id, name]) => ({ id, name }));
};
