export const origenDe = (issue) => (issue.sisu ? 'SISU' : 'SGA');

export const conoceElOrigen = (proyectos, issue) => !Array.isArray(proyectos) || proyectos.some((proyecto) => String(proyecto).trim().toUpperCase() === origenDe(issue));
