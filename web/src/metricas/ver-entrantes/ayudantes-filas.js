export const comoFilas = (filas) => filas.map(([label, test, f]) => ({ label, test, f }));

export const diasDelPeriodo = (m) => m.periodSlots().reduce((a, b) => a + b, 0) / 3;
