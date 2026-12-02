import { json } from '../../shared/http.js';
import { salirDeCopilot } from './ayudantes.js';

export const rutaSalirDeCopilot = (lanzar) => {
  let enCurso = null;
  return async (req, res) => {
    enCurso ??= salirDeCopilot(lanzar).finally(() => {
      enCurso = null;
    });
    return json(res, 200, await enCurso);
  };
};
