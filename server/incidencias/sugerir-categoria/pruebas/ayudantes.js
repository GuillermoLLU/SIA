import { fotoCon, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaSugerirCategoria } from '../rutas.js';

export const preguntaQueContesta = (respuesta) => {
  const preguntas = [];
  const preguntar = async (texto) => {
    preguntas.push(texto);
    return respuesta;
  };
  return { preguntar, preguntas };
};

export const servirCon = async (t, issues, preguntar) => servirComo(t, rutaSugerirCategoria({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] }), preguntar }));
