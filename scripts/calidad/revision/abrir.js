import { anunciarCuentas, anunciarUrl, arrancarBridge, esperarBridge, nuevasCuentas, parLibre, puertoDe, salirAlPedirlo, salirConSenales, servirWeb } from './ayudantes.js';

export const abrirRevision = async (puerto) => {
  const limpiezas = [];
  const cerrar = async () => {
    for (const limpiar of limpiezas.toReversed()) await limpiar();
  };
  try {
    const ws = await parLibre();
    const cuentas = nuevasCuentas();
    await esperarBridge(ws + 1, arrancarBridge(ws, cuentas, limpiezas));
    await servirWeb(puerto, ws, limpiezas);
    return { url: `http://localhost:${puerto}/?ws=${puerto}&api=${puerto}`, cuentas, cerrar };
  } catch (error) {
    await cerrar();
    throw error;
  }
};

export const revisarDesdeConsola = async (argv) => {
  try {
    const revision = await abrirRevision(puertoDe(argv));
    salirConSenales(revision.cerrar);
    salirAlPedirlo(revision.cerrar);
    anunciarUrl(revision.url);
    anunciarCuentas(revision.cuentas);
    return 0;
  } catch (error) {
    console.error(error.message);
    return 2;
  }
};
