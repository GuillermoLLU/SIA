export const crearTraducciones = (traducir) => {
  const hechas = new Map();
  return (id, nota) => {
    const hecha = hechas.get(id);
    if (hecha?.nota === nota) return hecha.traduccion;
    const traduccion = traducir(nota);
    const nueva = { nota, traduccion };
    hechas.set(id, nueva);
    traduccion.catch(() => {
      if (hechas.get(id) === nueva) hechas.delete(id);
    });
    return traduccion;
  };
};
