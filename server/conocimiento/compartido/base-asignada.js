export const crearBaseAsignada = (alCambiar) => {
  let asignada = null;
  return {
    actual: () => asignada,
    cambiarA: async (siguiente) => {
      if (JSON.stringify(siguiente) === JSON.stringify(asignada)) return;
      asignada = siguiente;
      await alCambiar(asignada);
    },
    olvidar: async () => {
      asignada = null;
      await alCambiar(null);
    },
  };
};
