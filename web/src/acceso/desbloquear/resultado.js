export const resultadoDesbloqueo = ({ ok, status, data }) => {
  if (ok) return { accion: 'abrir' };
  if (status === 429 && data?.wait) return { accion: 'esperar', segundos: data.wait };
  return { accion: 'fallar' };
};
