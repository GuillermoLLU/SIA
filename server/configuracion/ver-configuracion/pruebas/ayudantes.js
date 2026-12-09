export const almacenCon = (guardada) => {
  const almacen = { guardada, read: () => almacen.guardada, patch: (cambios) => { almacen.guardada = { ...almacen.guardada, ...cambios }; } };
  return almacen;
};
