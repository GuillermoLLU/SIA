const dosCifras = (n) => String(n).padStart(2, '0');

export const cuandoIso = (iso) => {
  const fecha = new Date(iso);
  return `${dosCifras(fecha.getDate())}/${dosCifras(fecha.getMonth() + 1)} ${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`;
};

const duracion = (minutos) => (minutos < 60 ? `${Math.max(0, Math.round(minutos))} min` : minutos < 1440 ? `${Math.round(minutos / 60)} h` : `${Math.round(minutos / 1440)} d`);

export const hace = (s, ahora) => duracion((ahora - new Date(s.replace(' ', 'T'))) / 60000);

export const enlazadas = (relacionadas) => relacionadas.split('|').map((x) => x.trim());
