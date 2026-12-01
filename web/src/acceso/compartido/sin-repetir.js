export const sinRepetir = (accion) => {
  let enCurso = null;
  return () => {
    enCurso ??= accion().finally(() => { enCurso = null; });
  };
};
