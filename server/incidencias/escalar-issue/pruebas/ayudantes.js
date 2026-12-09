import { fotoEnMemoria, jiraFalso, lecturaFalsa, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { NOTA_NUEVA } from '../../compartido/pruebas/constantes.js';
import { AHORA } from './constantes.js';

// Lo que escribe en Remedy, apuntado (cambiar y anotar); fallos: { cambiar, anotar }, un Error con que fallan
export const enRemedyFalso = (fallos = {}) => {
  const hechas = [];
  const hacer = (que) => async (id, valores) => {
    if (fallos[que]) throw fallos[que];
    hechas.push([que, id, valores]);
    return true;
  };
  return { hechas, cambiar: hacer('cambiar'), anotar: hacer('anotar') };
};

// las piezas de la ruta, con esas issues en la foto y lo que se cambie
export const piezasCon = (issues, cambios = {}) => ({
  foto: fotoEnMemoria(issues),
  platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [], platform_add_issue_note: NOTA_NUEVA, ...cambios.respuestas }),
  borradores: null,
  enRemedy: enRemedyFalso(),
  lectura: lecturaFalsa(),
  jira: jiraFalso(),
  jiraComenta: () => true,
  ahora: () => AHORA,
  ...cambios,
});

// las notas que ha dejado en la base: [etiqueta, visibilidad, texto]
export const notasDejadas = (platform) => platform.llamadas.filter(([, funcion]) => funcion === 'platform_add_issue_note').map(([, , a]) => [a.p_tag, a.p_visibility, a.p_body]);
