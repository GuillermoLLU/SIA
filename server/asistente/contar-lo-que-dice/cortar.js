export const cortar = (texto, tope) => {
  const signos = Array.from(texto);
  return signos.length > tope ? `${signos.slice(0, tope).join('')}…` : texto;
};
