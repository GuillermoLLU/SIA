let ultima = Promise.resolve();

export const enCola = (tarea) => {
  ultima = ultima.then(tarea, tarea);
  return ultima;
};
