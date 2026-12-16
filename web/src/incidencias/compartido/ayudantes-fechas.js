const dosCifras = (n) => String(n).padStart(2, '0');

const legible = (minutos) => (minutos < 60 ? `${Math.max(0, Math.round(minutos))} min` : minutos < 1440 ? `${Math.round(minutos / 60)} h` : `${Math.round(minutos / 1440)} d`);

export const cuando = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)} ${s.slice(11, 16)}` : '—');

export const cuandoIso = (iso) => {
  const fecha = new Date(iso);
  return `${dosCifras(fecha.getDate())}/${dosCifras(fecha.getMonth() + 1)} ${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`;
};

export const hace = (s, ahora) => legible((ahora - new Date(s.replace(' ', 'T'))) / 60000);

export const cuandoFrenteA = (s, ahora) => {
  const d = new Date(s.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '—';
  const hora = `${dosCifras(d.getHours())}:${dosCifras(d.getMinutes())}`;
  if (d.toDateString() === ahora.toDateString()) return `HOY ${hora}`;
  return `${dosCifras(d.getDate())}/${dosCifras(d.getMonth() + 1)}${d.getFullYear() === ahora.getFullYear() ? '' : `/${d.getFullYear()}`} ${hora}`;
};

const diasQuieta = (issue, ahora) => Math.max(0, Math.floor((ahora - new Date(issue.modified.replace(' ', 'T'))) / 86400000));

const nivelDeQuietud = (dias) => (dias >= 7 ? 'late' : dias >= 3 ? 'slow' : 'ok');

export const quietud = (issue, ahora) => {
  const dias = diasQuieta(issue, ahora);
  if (Number.isNaN(dias)) return { nivel: 'ok', texto: '—' };
  return { nivel: nivelDeQuietud(dias), texto: `${dias} ${dias === 1 ? 'día' : 'días'}` };
};
