import { borradorDe, cambiosDe, hayCambios, pideClaveNueva } from './ayudantes-equipo.js';
import { marcadoFicha } from './ayudantes-marcado-ficha.js';
import { cargar, mostrar } from './ayudantes-pantalla.js';

export const personaElegida = (e) => e.personas.find((persona) => persona.id === e.elegida);

const cambiosAhora = (e) => cambiosDe(personaElegida(e), e.borrador, e.reglas);

export const pintarFicha = (e) => {
  const persona = personaElegida(e);
  e.ficha.innerHTML = marcadoFicha({ persona, propia: persona.id === e.me.id, borrador: e.borrador, sucio: hayCambios(cambiosAhora(e)) || pideClaveNueva(e.borrador), creada: e.creada, preguntar: e.preguntar, roles: e.roles, reglas: e.reglas, base: e.base });
  if (e.preguntar) e.ficha.querySelector('[data-foot-confirm]').focus();
};

export const salirDeFicha = (e) => {
  e.creada = null;
  mostrar(e, 'list');
};

const cerrarFicha = async (e) => {
  const sinGuardar = hayCambios(cambiosAhora(e)) || pideClaveNueva(e.borrador);
  if (sinGuardar && !(await e.dialogs.confirm('Cambios sin guardar', '<p class="dlg-lead">Si vuelves al equipo se pierden los cambios de esta persona.</p>', 'Descartar cambios'))) return;
  salirDeFicha(e);
};

export const abrirFicha = (e, id) => {
  Object.assign(e, { elegida: id, preguntar: false });
  e.borrador = borradorDe(personaElegida(e));
  mostrar(e, 'person', { back: () => cerrarFicha(e), parent: 'Equipo' });
  pintarFicha(e);
};

const guardarCuenta = async (e, id, cuenta) => (Object.keys(cuenta).length ? (await e.api(`/users/${encodeURIComponent(id)}`, { method: 'PUT', body: cuenta })).warning : undefined);

const guardarProyectos = async (e, id, proyectos) => {
  if (proyectos) await e.api(`/knowledge/people/${encodeURIComponent(id)}/projects`, { method: 'PUT', body: { projects: proyectos } });
};

const volverAPintar = (e) => {
  if (!personaElegida(e)) return;
  e.borrador = borradorDe(personaElegida(e));
  pintarFicha(e);
};

export const guardarFicha = async (e, boton) => {
  const persona = personaElegida(e);
  const cambios = cambiosAhora(e);
  boton.disabled = true;
  try {
    const aviso = await guardarCuenta(e, persona.id, { ...cambios.user, ...(pideClaveNueva(e.borrador) ? { password: e.borrador.pw } : {}) });
    await guardarProyectos(e, persona.id, cambios.projects);
    e.toast(aviso || `Cambios de ${persona.name} guardados`);
    await cargar(e);
    volverAPintar(e);
  } catch (error) {
    e.ficha.querySelector('[data-save-msg]').textContent = error.message;
    boton.disabled = false;
  }
};

export const borrarPersona = async (e, boton) => {
  const persona = personaElegida(e);
  const mensaje = e.ficha.querySelector('[data-foot-msg]');
  if (e.ficha.querySelector('[data-foot-confirm]').value.trim().toLowerCase() !== persona.email) {
    mensaje.textContent = 'El email no coincide.';
    return;
  }
  boton.disabled = true;
  try {
    e.toast((await e.api(`/users/${encodeURIComponent(persona.id)}`, { method: 'DELETE' })).warning || 'Persona borrada');
    await cargar(e);
    salirDeFicha(e);
  } catch (error) {
    mensaje.textContent = error.message;
    boton.disabled = false;
  }
};
