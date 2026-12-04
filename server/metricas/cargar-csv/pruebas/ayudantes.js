export const subir = async (url, nombre, cuerpo) => {
  const respuesta = await fetch(`${url}/?name=${encodeURIComponent(nombre)}`, { method: 'POST', body: cuerpo });
  return { status: respuesta.status, body: await respuesta.json() };
};

export const trozosDe = (...textos) => (async function* () { yield* textos; })();
