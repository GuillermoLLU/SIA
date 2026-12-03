import { devolverEnElBridge } from './ayudantes-bridge.js';
import { dialogoHtml } from './ayudantes-vista.js';
import { AVISO, BOTON, DEVOLVER, TITULO } from './constantes.js';

const devolver = async (d, boton) => {
  const { id, text } = d.issueAbierta();
  boton.disabled = true;
  if (!await d.dialogos.open({ title: TITULO, centered: true, okLabel: DEVOLVER, bodyHTML: dialogoHtml(id, text) })) {
    boton.disabled = false;
    return;
  }
  try {
    await devolverEnElBridge(d.api, id);
  } catch (error) {
    boton.disabled = false;
    return d.avisarDelFallo(error.message);
  }
  await d.alDevolver();
  return d.avisar(AVISO);
};

export const alClicar = (d, evento) => {
  const boton = evento.target.closest(BOTON);
  if (boton) devolver(d, boton);
};
