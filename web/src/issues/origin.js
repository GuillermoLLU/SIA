export const originOf = (issue) => (issue.sisu ? 'SISU' : 'SGA');
// groups: los proyectos de alguien (el equipo de Issues los trae) → ¿puede llevar esta issue?
export const knowsOrigin = (groups, issue) => !Array.isArray(groups) || groups.some((g) => String(g).trim().toUpperCase() === originOf(issue));
