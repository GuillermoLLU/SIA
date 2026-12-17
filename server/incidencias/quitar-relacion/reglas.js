export const enlaceAQuitar = (id, hija, enlaces) => enlaces.find((enlace) => enlace.hija === hija && (enlace.padre === id || enlace.hija === id)) ?? null;

export const quitarEnLaBase = (id, enlace) => (enlace.origen === 'remedy'
  ? ['platform_cut_remedy_link', { p_issue: id, p_parent: enlace.padre, p_child: enlace.hija }]
  : ['platform_unlink_issues', { p_issue: id, p_child: enlace.hija }]);
