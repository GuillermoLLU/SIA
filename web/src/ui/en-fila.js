export const enFila = (abrir, { reposar, tapar }) => {
  let ultimo = null;
  return (opciones) => {
    const previo = ultimo;
    const cerrado = previo ? previo.cerrado.then(() => tapar(previo.reposado)).then(() => abrir(opciones)) : abrir(opciones);
    const este = { cerrado, reposado: cerrado.then(reposar) };
    ultimo = este;
    este.reposado.then(() => {
      if (ultimo === este) ultimo = null;
    });
    return cerrado;
  };
};
