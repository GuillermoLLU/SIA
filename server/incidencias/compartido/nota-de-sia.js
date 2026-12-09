// Una nota que deja SIA al hacer lo suyo: en la base y, con Remedy, como nota de trabajo («[ETIQUETA] texto», o el texto
// solo si no lleva etiqueta), interna o pública (los avisos al centro) → { id, remedy, warning? }. Si Remedy no la
// acepta, se queda en SIA y se avisa, sin error: reintentarla la duplicaría
export const dejarNota = async ({ platform, enRemedy }, accessToken, id, { etiqueta = null, texto, visibilidad = 'internal' }) => {
  const nueva = await platform.rpc(accessToken, 'platform_add_issue_note', { p_issue: id, p_body: texto, p_visibility: visibilidad, p_tag: etiqueta });
  try {
    const nota = { 'Detailed Description': etiqueta ? `[${etiqueta}] ${texto}` : texto, 'View Access': visibilidad === 'public' ? 'Public' : 'Internal' };
    return { id: nueva, remedy: await enRemedy.anotar(id, nota) };
  } catch (error) {
    return { id: nueva, remedy: false, warning: `Nota guardada en SIA, pero no en Remedy: ${error.message}` };
  }
};

// la interna de un paso del método («[ETIQUETA] texto»)
export const dejarNotaDeSia = (deps, accessToken, id, etiqueta, texto) => dejarNota(deps, accessToken, id, { etiqueta, texto });
