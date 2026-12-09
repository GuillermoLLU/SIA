export const leerColores = (texto) => {
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
};
