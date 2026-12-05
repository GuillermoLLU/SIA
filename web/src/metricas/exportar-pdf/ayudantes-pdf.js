export const sePuedeGuardar = () => Boolean(window.sia?.savePdf);

export const guardarElPdf = async (documento, titulo, avisar) => {
  const respuesta = await window.sia.savePdf(documento, titulo);
  if (respuesta.path) avisar(`Informe guardado en ${respuesta.path}.`);
  else if (respuesta.error) avisar(`No se pudo guardar el PDF: ${respuesta.error}`);
  return Boolean(respuesta.path);
};
