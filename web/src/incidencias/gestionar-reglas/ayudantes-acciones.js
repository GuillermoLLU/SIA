import { hayCambios } from './ayudantes-reglas.js';
import { cargar, elegir, pintar } from './ayudantes-pantalla.js';
import { AL_BORRARLA, AL_DEJARLA, BORRADA, BORRAR, CREADA, GUARDADA, RUTA } from './constantes.js';

const dejarla = (p) => !hayCambios(p.actual, p.borrador) || p.dialogos.confirm(...AL_DEJARLA);

export const irANueva = async (p) => {
  if (await dejarla(p)) elegir(p, null);
};

export const irA = async (p, id) => {
  if (id !== p.actual?.id && await dejarla(p)) elegir(p, p.reglas.find((regla) => regla.id === id));
};

const crear = (p, cuerpo) => p.api(RUTA, { method: 'POST', body: cuerpo });

const editar = (p, cuerpo) => p.api(`${RUTA}/${encodeURIComponent(p.borrador.id)}`, { method: 'PUT', body: cuerpo });

const fallo = (p, error) => {
  Object.assign(p, { ocupado: false, error: error.message });
  pintar(p);
};

const guardada = async (p, id, aviso) => {
  await cargar(p);
  p.alCambiar();
  p.avisar(aviso);
  p.ocupado = false;
  elegir(p, p.reglas.find((regla) => regla.id === id));
};

export const guardar = async (p) => {
  const nueva = !p.borrador.id;
  Object.assign(p, { ocupado: true, error: null });
  pintar(p);
  try {
    const { id } = await (nueva ? crear : editar)(p, { name: p.borrador.name, criteria: p.borrador.criteria });
    await guardada(p, id, nueva ? CREADA : GUARDADA);
  } catch (error) {
    fallo(p, error);
  }
};

const borrada = async (p) => {
  await p.api(`${RUTA}/${encodeURIComponent(p.borrador.id)}`, { method: 'DELETE' });
  await cargar(p);
  p.alCambiar();
  p.avisar(BORRADA);
  elegir(p, p.reglas[0]);
};

export const borrar = async (p) => {
  if (!await p.dialogos.confirm(`¿Borrar la regla «${p.borrador.name}»?`, AL_BORRARLA, BORRAR)) return;
  await borrada(p).catch((error) => fallo(p, error));
};
