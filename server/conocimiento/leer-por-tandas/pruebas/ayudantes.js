export const tablaDe = (cuantas, fallaDesde = Infinity) => {
  const filas = Array.from({ length: cuantas }, (_, i) => i);
  const pedidas = [];
  const range = async (desde, hasta) => {
    pedidas.push([desde, hasta]);
    if (pedidas.length > cuantas + 1) throw new Error('no acaba');
    return desde >= fallaDesde ? { data: null, error: { message: 'no deja' } } : { data: filas.slice(desde, hasta + 1), error: null };
  };
  return { filas, pedidas, consulta: () => ({ range }) };
};
