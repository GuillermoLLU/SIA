import path from 'node:path';
import { crearInforme } from './informe.js';
import { GRUPO } from './constantes.js';
import { NOMBRE_DE_LA_COPIA, SIN_COPIA_GUARDADA } from './constantes-copia.js';
import { copiasEn, leerLaGuardada, recorrer, sinDatos } from './ayudantes-copia.js';

export const crearCopia = ({ repositorio, carpeta, fs, ahora, registrar }) => {
  const fichero = path.join(carpeta, NOMBRE_DE_LA_COPIA);
  const estado = { datos: SIN_COPIA_GUARDADA };

  const metaDeJira = (mensaje = '') => ({ at: repositorio.ultimaDeJira(), tickets: [...repositorio.ticketsDeJira().values()].filter((ticket) => ticket.found).length, message: mensaje });

  const calcular = async (nombre, alContar = () => {}, sincronizar = async () => metaDeJira()) => {
    const informe = crearInforme({ start: repositorio.primerAno(GRUPO) || ahora().getUTCFullYear() });
    await recorrer(repositorio, informe, alContar);
    const jira = await sincronizar(informe.jiraKeys());
    return informe.build({ file: nombre, generated: ahora().toISOString(), tickets: repositorio.ticketsDeJira(), jira });
  };

  const guardar = (datos) => {
    fs.mkdirSync(carpeta, { recursive: true });
    fs.writeFileSync(`${fichero}.tmp`, JSON.stringify(datos));
    fs.renameSync(`${fichero}.tmp`, fichero);
  };

  const guardarSiSePuede = (datos) => {
    try {
      guardar(datos);
    } catch (error) {
      registrar(`[sia] la copia de las métricas no se ha guardado: ${error.message}`);
    }
  };

  const recalcular = async () => {
    const datos = await calcular('repositorio local').catch(sinDatos);
    if (datos) guardarSiSePuede(datos);
    return datos;
  };

  const leer = async () => {
    if (estado.datos === SIN_COPIA_GUARDADA) estado.datos = leerLaGuardada(fs, carpeta) || await recalcular();
    return estado.datos;
  };

  const publicar = async (nombre, alContar, sincronizar) => {
    const datos = await calcular(nombre, alContar, sincronizar);
    guardar(datos);
    estado.datos = datos;
    return datos;
  };

  const quitar = () => {
    copiasEn(fs, carpeta).forEach((nombre) => fs.rmSync(path.join(carpeta, nombre), { force: true }));
    estado.datos = null;
  };

  return { leer, publicar, quitar, metaDeJira };
};
