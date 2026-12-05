import { FIN_MS } from './constantes.js';
import { subirAlBridge } from './ayudantes-bridge.js';
import { ponerLaCapaDeLaCarga } from './ayudantes-capa.js';
import { avisoDeLaCarga, mensajeDelFallo } from './ayudantes-reglas.js';

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

export const subir = async (dependencias, fichero) => {
  const control = new AbortController();
  const capa = ponerLaCapaDeLaCarga(dependencias, () => control.abort());
  try {
    const { counts } = await subirAlBridge(dependencias.api, fichero, control.signal);
    capa.acabar();
    await esperar(FIN_MS);
    await dependencias.alCargar();
    dependencias.avisar(avisoDeLaCarga(counts));
  } catch (error) {
    dependencias.avisar(mensajeDelFallo(error));
  } finally {
    capa.quitar();
  }
};
