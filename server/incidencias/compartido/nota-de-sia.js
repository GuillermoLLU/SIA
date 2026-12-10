// Una nota interna que deja SIA al hacer lo suyo («[ETIQUETA] texto»): en la base y, con Remedy, como nota de trabajo
// → { id, remedy, warning? }. Si Remedy no la acepta, se queda en SIA y se avisa, sin error: reintentarla la duplicaría
export const dejarNotaDeSia = async ({ platform, enRemedy }, accessToken, id, etiqueta, texto) => {
  const nueva = await platform.rpc(accessToken, 'platform_add_issue_note', { p_issue: id, p_body: texto, p_visibility: 'internal', p_tag: etiqueta });
  try {
    return { id: nueva, remedy: await enRemedy.anotar(id, { 'Detailed Description': `[${etiqueta}] ${texto}`, 'View Access': 'Internal' }) };
  } catch (error) {
    return { id: nueva, remedy: false, warning: `Nota guardada en SIA, pero no en Remedy: ${error.message}` };
  }
};
