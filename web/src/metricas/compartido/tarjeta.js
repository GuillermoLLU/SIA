export const crearTarjeta = ({ marca, avanceDe, pintar }) => {
  const t0 = Date.now();
  const el = document.createElement('div');
  el.className = 'mt-loading';
  el.dataset.marca = marca;
  const estado = { ultimo: null, inicioDeFase: t0, tope: 0 };
  return {
    el,
    set: (p) => {
      if (p?.phase !== estado.ultimo?.phase) estado.inicioDeFase = Date.now();
      if (p) estado.ultimo = p;
    },
    tick: () => {
      const t = Date.now(), vista = avanceDe(estado.ultimo, { elapsed: t - t0, faseMs: t - estado.inicioDeFase });
      estado.tope = Math.max(estado.tope, vista.percent);
      pintar(el, { ...vista, percent: estado.tope });
    },
  };
};
