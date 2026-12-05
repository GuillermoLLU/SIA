export const crearTurno = () => {
  let anterior = Promise.resolve();
  return (tarea) => {
    const hecha = anterior.then(tarea);
    anterior = hecha.catch(() => {});
    return hecha;
  };
};
