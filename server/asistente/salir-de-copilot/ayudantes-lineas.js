const mensajeDe = (texto) => {
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
};

export const mensajesDe = (lineas) => lineas.map(mensajeDe).filter(Boolean);
