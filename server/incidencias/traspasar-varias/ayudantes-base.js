import { origenParaLaBase } from '../compartido/origen.js';
import { sinRepetir } from './ayudantes.js';

const traspasarUna = ({ foto, platform }, accessToken, id, { to, comment }) => platform.rpc(accessToken, 'platform_transfer_issue', { p_issue: id, p_to: to, p_comment: comment.trim(), ...origenParaLaBase(foto, id) })
  .then(() => ({ id }), (error) => ({ id, error: error.message }));

export const traspasarCada = async (deps, accessToken, cuerpo) => {
  const resultados = [];
  for (const id of sinRepetir(cuerpo.ids)) resultados.push(await traspasarUna(deps, accessToken, id, cuerpo));
  return resultados;
};
