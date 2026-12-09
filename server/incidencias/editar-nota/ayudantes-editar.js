import { problemaDeEditar } from '../compartido/edicion.js';

export const editarNota = async (platform, { user, accessToken }, id, numero, texto) => {
  const notas = await platform.rpc(accessToken, 'platform_issue_notes', { p_issue: id });
  const problema = problemaDeEditar(notas.find((nota) => nota.id === numero), user.id, new Date());
  if (!problema) await platform.rpc(accessToken, 'platform_edit_issue_note', { p_note: numero, p_body: texto.trim() });
  return problema;
};
