export const deChat = (lista) => lista.filter(({ issue }) => !issue);

const sinChat = ({ id, caido }) => (caido ? [{ id, hacer: 'conectar' }] : []);

const siNoEsta = ({ id, pasivo, perdido, abriendo }) => {
  if (pasivo || (perdido && abriendo)) return [{ id, hacer: 'quitar' }];
  return perdido ? [{ id, hacer: 'darPorMuerto' }] : [];
};

const siEsta = ({ id, perdido }, { attached }) => (perdido ? [{ id, hacer: attached ? 'pasarAPasivo' : 'reenganchar' }] : []);

const accionDe = (local, remotos) => {
  if (!local.remoto) return sinChat(local);
  const remoto = remotos.get(local.remoto);
  return remoto ? siEsta(local, remoto) : siNoEsta(local);
};

const arrancando = ({ lanzado, remoto }) => lanzado && !remoto;

const nuevosDe = (locales, propios, cerrados) => {
  if (locales.some(arrancando)) return [];
  const deAqui = new Set(locales.map(({ remoto }) => remoto));
  return propios.filter(({ id }) => !deAqui.has(id) && !cerrados.has(id));
};

export const reconciliar = (locales, lista, cerrados) => {
  const propios = deChat(lista);
  const remotos = new Map(propios.map((remoto) => [remoto.id, remoto]));
  return {
    acciones: locales.flatMap((local) => accionDe(local, remotos)),
    nuevos: nuevosDe(locales, propios, cerrados),
    cerrados: new Set([...cerrados].filter((id) => remotos.has(id))),
  };
};

export const sePuedeTraer = ({ remoto, pasivo, perdido }) => Boolean(remoto) && (pasivo || perdido);
