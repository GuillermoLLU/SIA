export const faltaElCodigo = (texto) => !/\S/.test(texto);

export const peticionDe = (texto) => ({ with: texto.trim() });
