const cerrar = (tarjeta) => {
  for (const boton of tarjeta.querySelectorAll('button')) boton.disabled = true;
};

const contestar = (e, boton, mandada) => {
  if (!mandada) return;
  cerrar(boton.closest('.cv-ask'));
  e.alContestar();
};

const elegir = (e, boton, { pregunta, opciones }, pedido) => {
  contestar(e, boton, e.alElegir(pedido, { [pregunta]: opciones[boton.dataset.opcion] }));
  boton.classList.toggle('picked', boton.disabled);
};

const descartar = (e, boton) => {
  if (e.alDescartar()) cerrar(boton.closest('.cv-ask'));
};

const decidir = (e, boton, _fila, pedido) => contestar(e, boton, e.alDecidir(pedido, boton.dataset.decide === 'si'));

const responder = (e, boton, fila) => {
  const pedido = e.pedidos.get(fila.id);
  if (pedido) (boton.dataset.decide ? decidir : elegir)(e, boton, fila, pedido);
};

export const alPulsar = (e, objetivo, fila) => {
  const boton = objetivo.closest('button');
  if (boton) ('ninguna' in boton.dataset ? descartar : responder)(e, boton, fila);
};
