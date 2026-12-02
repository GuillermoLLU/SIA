export const enFila = (abrir, pausa) => {
  let ultimo = null;
  return (opciones) => {
    const turno = ultimo ? ultimo.then(pausa).then(() => abrir(opciones)) : abrir(opciones);
    ultimo = turno;
    turno.then(() => {
      if (ultimo === turno) ultimo = null;
    });
    return turno;
  };
};
