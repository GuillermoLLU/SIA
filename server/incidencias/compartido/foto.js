import { huellaDe, leerFoto } from './ayudantes-foto.js';
import { vigente } from './ayudantes-remedy.js';
import { CADA_MS } from './constantes-remedy.js';
import { FOTO_VACIA } from './constantes.js';
import { fotoDeRemedy } from './remedy.js';

const lectorDelFichero = (fichero) => {
  let leida = { huella: null };
  return () => {
    const huella = huellaDe(fichero);
    if (huella !== leida.huella) leida = { huella, foto: leerFoto(fichero) };
    return leida.foto;
  };
};

// La última foto leída de cada conexión, que se renueva al arrancar, cada 5 minutos, cuando cambia la conexión y cuando
// se pide al día y ha caducado; dos renovaciones a la vez esperan a la misma. Si Remedy falla y ya había una foto de esa
// conexión, se sigue con ella; si no, el error llega a quien la pidió al día. Sin conexión, leer da null.
const lectorDeRemedy = ({ remedy, registrar }) => {
  let leida = null;
  let enCurso = null;
  const renovar = async (clave) => {
    try {
      leida = { clave, at: Date.now(), foto: await fotoDeRemedy(remedy, new Date()) };
    } catch (error) {
      if (leida?.clave !== clave) throw error;
      registrar(`[sia] no se pudo leer Remedy, sigue la foto anterior: ${error.message}`);
    }
  };
  const alDia = async () => {
    const clave = remedy.connection();
    if (!clave || vigente(leida, clave, Date.now())) return;
    enCurso ??= renovar(clave).finally(() => { enCurso = null; });
    await enCurso;
  };
  const enSegundoPlano = () => alDia().catch((error) => registrar(`[sia] no se pudo leer Remedy: ${error.message}`));
  const leer = () => {
    const clave = remedy.connection();
    if (!clave) return null;
    if (leida?.clave === clave) return leida.foto;
    enSegundoPlano();
    return FOTO_VACIA;
  };
  // tras escribir en Remedy, la foto que hay ya no está al día: la próxima vez que se pida al día, se vuelve a leer
  const caducar = () => {
    if (leida) leida = { ...leida, at: -Infinity };
  };
  enSegundoPlano();
  setInterval(enSegundoPlano, CADA_MS).unref();
  return { leer, alDia, caducar, conectada: () => Boolean(remedy.connection()) };
};

const SIN_REMEDY = { leer: () => null, alDia: async () => {}, caducar: () => {}, conectada: () => false };

// La foto de las issues: con Remedy configurado (conRemedy: { remedy, registrar }, el cliente de remedy/client.js), la
// última leída de Remedy; sin él, la del CSV del fichero, que se vuelve a leer solo si ha cambiado.
export const crearFoto = (fichero, conRemedy) => {
  const delFichero = lectorDelFichero(fichero);
  const deRemedy = conRemedy ? lectorDeRemedy(conRemedy) : SIN_REMEDY;
  const leer = () => deRemedy.leer() ?? delFichero();
  return { leer, buscar: (id) => leer().issues.find((issue) => issue.id === id) ?? null, alDia: deRemedy.alDia, caducar: deRemedy.caducar, deRemedy: deRemedy.conectada };
};
