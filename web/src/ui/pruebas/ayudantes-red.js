export const redFalsa = (t, rutas) => {
  const llamadas = [];
  t.mock.method(globalThis, 'fetch', async (url, opciones) => {
    const clave = `${opciones.method} ${new URL(url).pathname}`;
    llamadas.push({ clave, cabeceras: opciones.headers, cuerpo: opciones.body === undefined ? undefined : JSON.parse(opciones.body), conPlazo: Boolean(opciones.signal) });
    const respuesta = await rutas[clave]();
    return new Response(JSON.stringify(respuesta.body), { status: respuesta.status });
  });
  return llamadas;
};

export const sinRed = () => {
  throw new TypeError('Failed to fetch');
};
