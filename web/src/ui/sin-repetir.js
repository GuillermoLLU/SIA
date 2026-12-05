export const sinRepetir = (accion) => {
  let enCurso = null;
  return (...datos) => {
    enCurso ??= accion(...datos).finally(() => { enCurso = null; });
  };
};
