export const borrar = async ({ carga, copia, repositorio }) => {
  await repositorio.borrarTodo((done, total) => { carga.avanzar({ phase: 'clear', done, total }); });
  copia.quitar();
  return { cleared: true };
};
