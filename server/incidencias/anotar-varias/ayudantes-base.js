import { sinRepetir } from './ayudantes.js';

const anotarUna = (platform, accessToken, id, body) => platform.rpc(accessToken, 'platform_add_issue_note', { p_issue: id, p_body: body.trim(), p_visibility: 'internal', p_tag: null })
  .then(() => ({ id }), (error) => ({ id, error: error.message }));

export const anotarCada = async (platform, accessToken, { ids, body }) => {
  const resultados = [];
  for (const id of sinRepetir(ids)) resultados.push(await anotarUna(platform, accessToken, id, body));
  return resultados;
};
