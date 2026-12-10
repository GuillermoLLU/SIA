import { pickClick } from '../../ui/picker.js';
import { abrirAlta, cerrarAlta, darDeAlta, pintarAlta } from './ayudantes-alta.js';
import { claveFuerte } from './ayudantes-clave.js';
import { copiar } from './ayudantes-copiar.js';
import { alternada, borradorDe, conVista, pideClaveNueva } from './ayudantes-equipo.js';
import { abrirFicha, borrarPersona, guardarFicha, personaElegida, pintarFicha } from './ayudantes-ficha.js';
import { abrirRoles } from './ayudantes-pantalla.js';

const otraClave = (e, campo) => {
  campo.value = claveFuerte();
  if (e.pantalla === 'new') e.alta.pw = campo.value;
  else e.borrador = { ...e.borrador, pw: campo.value };
};

const enLaClave = (e, objetivo) => {
  const campo = e.ficha.querySelector('[data-edit-pw], [data-new="pw"]');
  if (objetivo.closest('[data-pw-copy]')) return copiar(campo.value, campo, e.toast);
  return objetivo.closest('[data-pw-regen]') ? otraClave(e, campo) : null;
};

const enElAlta = (e, objetivo) => {
  const vista = objetivo.closest('[data-new-view]')?.dataset.newView;
  if (vista) return pintarAlta(Object.assign(e, { alta: conVista(e.alta, vista) }));
  const proyecto = objetivo.closest('[data-new-g]')?.dataset.newG;
  if (proyecto) return pintarAlta(Object.assign(e, { alta: { ...e.alta, kn: alternada(e.alta.kn, proyecto) } }));
  if (objetivo.closest('[data-new-cancel]')) return cerrarAlta(e);
  const crear = objetivo.closest('[data-new-ok]');
  return crear ? darDeAlta(e, crear) : undefined;
};

const enLosDatosDeAcceso = (e, objetivo) => {
  const de = objetivo.closest('[data-copy-of]')?.dataset.copyOf;
  if (de) return copiar(e.ficha.querySelector(`[data-copy="${de}"]`).value, e.ficha.querySelector(`[data-copy="${de}"]`), e.toast);
  return objetivo.closest('[data-copy-both]') ? copiar(`Email: ${e.creada.email}\nContraseña: ${e.creada.pw}`, null, e.toast) : null;
};

const conBorrador = (e, cambios) => pintarFicha(Object.assign(e, { borrador: { ...e.borrador, ...cambios } }));

const enElBorrador = (e, objetivo) => {
  const vista = objetivo.closest('[data-view]')?.dataset.view;
  if (vista) return pintarFicha(Object.assign(e, { borrador: conVista(e.borrador, vista) }));
  const proyecto = objetivo.closest('[data-g]')?.dataset.g;
  if (proyecto) return conBorrador(e, { kn: alternada(e.borrador.kn, proyecto) });
  if (objetivo.closest('[data-access]')) return conBorrador(e, { active: !e.borrador.active });
  if (objetivo.closest('[data-new-pw]')) return conBorrador(e, { pw: pideClaveNueva(e.borrador) ? null : claveFuerte() });
  return objetivo.closest('[data-discard]') ? pintarFicha(Object.assign(e, { borrador: borradorDe(personaElegida(e)) })) : null;
};

const enLaFicha = (e, objetivo) => {
  const guardar = objetivo.closest('[data-save]');
  if (guardar) return guardarFicha(e, guardar);
  if (objetivo.closest('[data-foot="delete"]')) return pintarFicha(Object.assign(e, { preguntar: !e.preguntar }));
  if (objetivo.closest('[data-foot-cancel]')) return pintarFicha(Object.assign(e, { preguntar: false }));
  const borrar = objetivo.closest('[data-foot-ok]');
  return borrar ? borrarPersona(e, borrar) : enElBorrador(e, objetivo);
};

export const alPulsarEnLaFicha = (e, { target: objetivo }) => {
  if (enLaClave(e, objetivo) !== null) return;
  if (e.pantalla === 'new') return enElAlta(e, objetivo);
  if (enLosDatosDeAcceso(e, objetivo) === null) enLaFicha(e, objetivo);
};

export const alPulsar = (e, evento) => {
  const objetivo = evento.target;
  if (pickClick(e.raiz, objetivo)) return;
  if (objetivo.closest('[data-metrics]')) return e.onMetrics();
  if (objetivo.closest('[data-act="new"]')) return abrirAlta(e);
  if (objetivo.closest('[data-act="roles"]')) return abrirRoles(e);
  const fila = objetivo.closest('.pp-row:not(.hd)');
  return fila ? abrirFicha(e, fila.dataset.id) : undefined;
};
