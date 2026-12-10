const sinEscribir = (campos) => campos.filter(([, valor]) => !valor.trim()).map(([nombre]) => nombre);

export const problemaPin = ({ actual, nuevo, repetido }, largo) => {
  const faltan = sinEscribir([...(actual === null ? [] : [['el PIN actual', actual]]), ['el PIN nuevo', nuevo], ['la repetición', repetido]]);
  if (faltan.length) return `Escribe ${new Intl.ListFormat('es').format(faltan)}.`;
  if (nuevo.length !== largo || /\D/.test(nuevo)) return `El PIN son ${largo} dígitos.`;
  return nuevo === repetido ? '' : 'Los dos PIN no coinciden.';
};
