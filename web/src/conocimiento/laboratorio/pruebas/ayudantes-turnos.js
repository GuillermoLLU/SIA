export const libre = () => ({ turno: null, enEspera: false });

export const accionRetenida = () => {
  const { promise, resolve } = Promise.withResolvers();
  let veces = 0;
  return {
    hacer: () => {
      veces += 1;
      return promise;
    },
    acabar: resolve,
    veces: () => veces,
  };
};
