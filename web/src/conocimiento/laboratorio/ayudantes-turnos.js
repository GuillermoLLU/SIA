const conTurno = (e, accion) => {
  e.turno = accion().finally(() => { e.turno = null; });
  return e.turno;
};

export const siEstaLibre = async (e, accion) => {
  if (e.turno || e.enEspera) return;
  await conTurno(e, accion);
};

export const enSuTurno = async (e, accion) => {
  if (e.enEspera) return;
  e.enEspera = true;
  await e.turno;
  e.enEspera = false;
  await conTurno(e, accion);
};
