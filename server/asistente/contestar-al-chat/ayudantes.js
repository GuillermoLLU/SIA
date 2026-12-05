export const elegida = ({ input }, respuestas) => {
  const respuesta = respuestas?.[input.questions[0].question];
  return typeof respuesta === 'string' ? respuesta : '';
};

export const decisionDe = ({ action }, aprobado) => ({ approved: aprobado, ...(aprobado && action && { selectedAction: action }) });
