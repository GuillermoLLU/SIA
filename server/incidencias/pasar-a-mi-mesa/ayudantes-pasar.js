import { conEstado } from '../../shared/con-estado.js';
import { aSuNombre } from '../compartido/ayudantes-coger.js';
import { origenParaLaBase } from '../compartido/origen.js';

// La base la pasa a su mesa; en Remedy, a su nombre y en el estado en que estaba. Si Remedy no lo acepta, sigue siendo
// suya en SIA y se dice
export const pasarAMiMesa = async ({ foto, platform, enRemedy }, { user, accessToken }, id) => {
  await platform.rpc(accessToken, 'platform_take_issue', { p_issue: id, ...origenParaLaBase(foto, id) });
  const issue = foto.buscar(id);
  const valores = issue && aSuNombre(issue, user.name);
  if (!valores) return;
  try {
    await enRemedy.cambiar(id, valores);
  } catch (error) {
    throw conEstado(error.status || 503, `${id} ya es tuya en SIA, pero Remedy no la ha cambiado: ${error.message}`);
  }
};
