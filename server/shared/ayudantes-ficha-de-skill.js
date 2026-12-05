const lineaDe = (linea) => {
  const [clave, ...valor] = linea.split(':');
  return valor.length ? [[clave.trim(), valor.join(':').trim().replace(/^(["'])((?:(?!\1).)*)\1$/, '$2')]] : [];
};

export const cabecera = (texto) => {
  const encontrada = texto.match(/^---\r?\n[\s\S]*?\n---/);
  return encontrada ? Object.fromEntries(encontrada[0].split('\n').flatMap(lineaDe)) : {};
};
