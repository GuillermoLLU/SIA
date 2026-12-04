export const segundos = (desde, hasta) => `${((hasta - desde) / 1000).toFixed(1).replace('.', ',')} s`;
