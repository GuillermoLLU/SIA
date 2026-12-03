import { subirAlBridge } from './ayudantes-bridge.js';
import { ENTRADA } from './constantes.js';

const cargar = async (c, fichero) => {
  c.cargando = true;
  c.alEmpezar();
  try {
    const { meta } = await subirAlBridge(c.api, fichero);
    c.avisar(`Foto cargada: ${meta.issues} incidencias.`);
  } catch (error) {
    c.avisarDelFallo(error.message);
  }
  c.cargando = false;
  await c.alCargar();
};

export const alClicar = (c, evento) => {
  if (evento.target.matches(ENTRADA)) c.eligiendo = true;
};

export const alElegir = (c, evento) => {
  if (evento.target.matches(ENTRADA)) c.eligiendo = false;
};

export const alVolver = (c) => {
  c.eligiendo = false;
};

export const alCambiar = (c, evento) => {
  const [fichero] = evento.target.matches(ENTRADA) ? evento.target.files : [];
  if (fichero) cargar(c, fichero);
};
