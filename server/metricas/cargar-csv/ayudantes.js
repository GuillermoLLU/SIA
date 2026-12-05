import { csvReader } from '../../shared/csv.js';
import { GRUPO } from '../compartido/constantes.js';
import { ErrorDeDatos } from '../compartido/error-de-datos.js';
import { CANCELADO, SIN_FILAS } from './constantes.js';

const cancelada = () => Object.assign(new Error(CANCELADO), { status: 409, cancelled: true });

const sinCancelar = (senal) => {
  if (senal.aborted) throw cancelada();
};

const leer = async (trozos, transaccion, { senal, avance }) => {
  const lector = csvReader((fila) => transaccion.guardar(fila));
  for await (const trozo of trozos) {
    sinCancelar(senal);
    lector.push(trozo);
    avance.done += Buffer.byteLength(trozo);
  }
  sinCancelar(senal);
  lector.end();
  if (!transaccion.leidas) throw new ErrorDeDatos(SIN_FILAS);
};

const guardarElCsv = async ({ carga, repositorio, registrar }, trozos, nombre, bytes) => {
  const senal = carga.permitirCancelar();
  const avance = carga.avanzar({ phase: 'download', done: 0, total: bytes, unit: 'bytes' });
  const transaccion = repositorio.empezar();
  try {
    await leer(trozos, transaccion, { senal, avance });
    const cuentas = transaccion.confirmar();
    carga.impedirCancelar();
    return cuentas;
  } catch (error) {
    transaccion.deshacer();
    registrar(`[sia] la carga del CSV «${nombre}» no ha entrado: ${error.message}`);
    throw error;
  }
};

const delGrupo = (repositorio) => repositorio.cuantasDelInforme(GRUPO);

export const cargar = async (dependencias, trozos, nombre, bytes) => {
  const cuentas = await guardarElCsv(dependencias, trozos, nombre, bytes);
  const calculo = dependencias.carga.avanzar({ phase: 'compute', done: 0, total: delGrupo(dependencias.repositorio) });
  const datos = await dependencias.copia.publicar(nombre, () => { calculo.done++; });
  return { meta: datos.meta, counts: cuentas };
};
