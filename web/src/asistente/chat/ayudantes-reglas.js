export const deChat = (lista) => lista.filter(({ issue }) => !issue);

const sinChat = ({ id, caido }) => (caido ? [{ id, hacer: 'conectar' }] : []);

const sobra = ({ pasivo, perdido, abriendo }) => pasivo || (perdido && abriendo);

const siNoEsta = ({ id, perdido }) => (perdido ? [{ id, hacer: 'darPorMuerto' }] : []);

const siEsta = ({ id, perdido }, { attached }) => (perdido ? [{ id, hacer: attached ? 'pasarAPasivo' : 'reenganchar' }] : []);

const accionDe = (local, remotos) => {
  if (!local.remoto) return sinChat(local);
  const remoto = remotos.get(local.remoto);
  return remoto ? siEsta(local, remoto) : siNoEsta(local);
};

const seVa = (remotos) => (local) => local.remoto && !remotos.has(local.remoto) && sobra(local);

const arrancando = ({ lanzado, remoto }) => lanzado && !remoto;

const nuevosDe = (locales, propios, cerrados) => {
  if (locales.some(arrancando)) return [];
  const deAqui = new Set(locales.map(({ remoto }) => remoto));
  return propios.filter(({ id }) => !deAqui.has(id) && !cerrados.has(id));
};

export const reconciliar = (locales, lista, cerrados) => {
  const propios = deChat(lista);
  const remotos = new Map(propios.map((remoto) => [remoto.id, remoto]));
  const seQuita = seVa(remotos);
  return {
    sobran: locales.filter(seQuita).map(({ id }) => id),
    acciones: locales.filter((local) => !seQuita(local)).flatMap((local) => accionDe(local, remotos)),
    nuevos: nuevosDe(locales, propios, cerrados),
    cerrados: new Set([...cerrados].filter((id) => remotos.has(id))),
  };
};

export const sePuedeTraer = ({ remoto, pasivo, perdido }) => Boolean(remoto) && (pasivo || perdido);
