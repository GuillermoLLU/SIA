const dos = (n) => String(n).padStart(2, '0');

export const cuandoFrenteA = (s, ahora) => {
  const d = new Date(s.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '—';
  const hora = `${dos(d.getHours())}:${dos(d.getMinutes())}`;
  if (d.toDateString() === ahora.toDateString()) return `HOY ${hora}`;
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}${d.getFullYear() === ahora.getFullYear() ? '' : `/${d.getFullYear()}`} ${hora}`;
};
