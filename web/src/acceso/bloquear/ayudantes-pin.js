const sinEscribir = (campos) => campos.filter(([, valor]) => !valor.trim()).map(([nombre]) => nombre);

export const problemaPin = (pin, repetido, largo) => {
  const faltan = sinEscribir([['el PIN', pin], ['la repetición', repetido]]);
  if (faltan.length) return `Escribe ${new Intl.ListFormat('es').format(faltan)}.`;
  if (pin.length !== largo || /\D/.test(pin)) return `El PIN son ${largo} dígitos.`;
  return pin === repetido ? '' : 'Los dos PIN no coinciden.';
};
