export const panelNuevo = ({ pila, ...dependencias }) => {
  const raiz = document.createElement('div');
  raiz.className = 'chat-pane';
  raiz.hidden = true;
  pila.append(raiz);
  return { ...dependencias, raiz, lanzado: false, muerto: false, perdido: false, caido: false, pregunta: null, borrador: null, conexion: null, portada: null, aviso: null, copilot: null };
};

const seEscribeEnOtroSitio = () => document.activeElement?.matches('input, textarea') && !document.activeElement.closest('.composer');

export const enfocar = (pieza) => {
  if (!seEscribeEnOtroSitio()) pieza.enfocar();
};
