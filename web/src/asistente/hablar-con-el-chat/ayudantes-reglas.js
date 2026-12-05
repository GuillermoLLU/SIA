export const leer = (texto) => {
  try {
    return Object(JSON.parse(texto));
  } catch {
    return {};
  }
};
