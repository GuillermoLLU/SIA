export const duracion = (m) => (m < 60 ? `${Math.max(0, Math.round(m))} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`);

export const aTiempo = (historico) => (historico.onTimePct == null ? '—' : `${historico.onTimePct} %`);

export const enCoger = (historico) => (historico.avgPickMin == null ? '—' : duracion(historico.avgPickMin));
