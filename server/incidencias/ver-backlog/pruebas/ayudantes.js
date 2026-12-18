const dosCifras = (numero) => String(numero).padStart(2, '0');

export const haceHoras = (horas) => {
  const fecha = new Date(Date.now() - horas * 3_600_000);
  return `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())} ${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`;
};
