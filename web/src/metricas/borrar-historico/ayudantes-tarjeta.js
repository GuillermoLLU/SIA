import { avanceDe, tarjetaHtml } from './ayudantes-avance.js';

const ponerAlDia = (el, vista) => {
  el.querySelector('[role=progressbar]').setAttribute('aria-valuenow', vista.percent);
  el.querySelector('.mt-load-figure b').textContent = `${vista.percent}`;
  el.querySelector('.mt-load-bar i').style.width = `${vista.percent}%`;
  el.querySelector('.mt-load-now span').textContent = vista.left;
};

const pintar = (el, vista) => {
  if (!el.firstElementChild) el.innerHTML = tarjetaHtml(vista);
  ponerAlDia(el, vista);
};

export const crearTarjeta = (t0, ahora) => {
  const el = document.createElement('div');
  el.className = 'mt-loading';
  el.dataset.marca = 'capa-del-borrado';
  const estado = { ultimo: null, inicioDeFase: t0, tope: 0 };
  return {
    el,
    set: (p) => {
      if ((p?.phase ?? null) !== (estado.ultimo?.phase ?? null)) estado.inicioDeFase = ahora();
      estado.ultimo = p ?? estado.ultimo;
    },
    tick: () => {
      const t = ahora(), vista = avanceDe(estado.ultimo, { elapsed: t - t0, faseMs: t - estado.inicioDeFase });
      estado.tope = Math.max(estado.tope, vista.percent);
      pintar(el, { ...vista, percent: estado.tope });
    },
  };
};
