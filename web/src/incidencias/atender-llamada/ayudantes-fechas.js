const dos = (n) => String(n).padStart(2, '0');

const legible = (minutos) => {
  if (minutos < 60) return `${Math.max(0, Math.round(minutos))} min`;
  return minutos < 1440 ? `${Math.round(minutos / 60)} h` : `${Math.round(minutos / 1440)} d`;
};

export const cuando = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)} ${s.slice(11, 16)}` : '—');

export const hace = (s, ahora) => legible((ahora - new Date(s.replace(' ', 'T'))) / 60000);

export const cuandoFrenteA = (s, ahora) => {
  const d = new Date(s.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '—';
  const hora = `${dos(d.getHours())}:${dos(d.getMinutes())}`;
  if (d.toDateString() === ahora.toDateString()) return `HOY ${hora}`;
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}${d.getFullYear() === ahora.getFullYear() ? '' : `/${d.getFullYear()}`} ${hora}`;
};
