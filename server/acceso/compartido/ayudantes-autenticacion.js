import { DESACTIVADA, RENOVAR_ANTES_MS, REVISAR_PERFIL_MS, TRANSITORIOS } from './constantes.js';
import { crearFreno } from './freno.js';
import { nuevaSesion, sesionDe, sesionesVivas } from './sesiones.js';

const recuperarGuardadas = (sesiones) => new Map(sesionesVivas(sesiones).map((sesion) => [sesion.hash, { sesion, vigente: null, guardada: true }]));

const todas = (estado) => [...estado.entradas.values()].map((entrada) => entrada.sesion);

const persistir = (estado, deps) => {
  const guardadas = [...estado.entradas.values()].filter((entrada) => entrada.guardada).map((entrada) => entrada.sesion);
  deps.writeConfig({ ...deps.readConfig(), sessions: sesionesVivas(guardadas) });
};

export const estadoInicial = (deps) => {
  const sesiones = deps.readConfig().sessions;
  const estado = { entradas: recuperarGuardadas(sesiones), enCurso: new Map(), freno: crearFreno() };
  if (Array.isArray(sesiones) && sesiones.some((sesion) => !sesion?.refreshToken)) persistir(estado, deps);
  return estado;
};

const soltar = (estado, deps, entrada) => {
  estado.entradas.delete(entrada.sesion.hash);
  if (entrada.guardada) persistir(estado, deps);
};

const fallar = (estado, mensaje) => {
  const intento = estado.freno.intentar(false);
  return intento.wait ? { wait: intento.wait } : { error: mensaje };
};

const abrirSesion = (estado, deps, { tokens, user, recordar }) => {
  const { token, session } = nuevaSesion({ userId: user.id, refreshToken: tokens.refreshToken, remember: recordar });
  estado.entradas.set(session.hash, { sesion: session, vigente: { accessToken: tokens.accessToken, expiresAt: tokens.expiresAt, user, checkedAt: Date.now() }, guardada: recordar });
  if (recordar) persistir(estado, deps);
  return { token, user };
};

const perfilTras = async (estado, deps, tokens) => {
  try {
    return { user: await deps.platform.rpc(tokens.accessToken, 'platform_whoami') };
  } catch (error) {
    await Promise.allSettled([deps.platform.signOut(tokens.accessToken)]);
    if (TRANSITORIOS.has(error.status)) throw error;
    return fallar(estado, DESACTIVADA);
  }
};

export const entrar = async (estado, deps, { email, password, recordar }) => {
  const espera = estado.freno.espera();
  if (espera) return { wait: espera };
  let tokens;
  try {
    tokens = await deps.platform.signIn(email.trim().toLowerCase(), password);
  } catch (error) {
    if (TRANSITORIOS.has(error.status)) throw error;
    return fallar(estado, error.message);
  }
  const perfil = await perfilTras(estado, deps, tokens);
  if (!perfil.user) return perfil;
  estado.freno.intentar(true);
  return abrirSesion(estado, deps, { tokens, user: perfil.user, recordar });
};

const sigueValiendo = (vigente) => Boolean(vigente)
  && vigente.expiresAt - Date.now() > RENOVAR_ANTES_MS
  && Date.now() - vigente.checkedAt < REVISAR_PERFIL_MS;

const jwtVigente = async (estado, deps, entrada) => {
  if (entrada.vigente && entrada.vigente.expiresAt - Date.now() > RENOVAR_ANTES_MS) return entrada.vigente;
  const tokens = await deps.platform.refresh(entrada.sesion.refreshToken);
  entrada.sesion.refreshToken = tokens.refreshToken;
  if (entrada.guardada) persistir(estado, deps);
  return tokens;
};

const recuperar = (estado, deps, { entrada, vigente, error }) => {
  if (!TRANSITORIOS.has(error.status)) {
    soltar(estado, deps, entrada);
    return null;
  }
  if (vigente && vigente.expiresAt > Date.now()) return { user: vigente.user, accessToken: vigente.accessToken };
  throw error;
};

const renovar = async (estado, deps, entrada) => {
  const { vigente } = entrada;
  try {
    const { accessToken, expiresAt } = await jwtVigente(estado, deps, entrada);
    const user = await deps.platform.rpc(accessToken, 'platform_whoami');
    entrada.vigente = { accessToken, expiresAt, user, checkedAt: Date.now() };
    return { user, accessToken };
  } catch (error) {
    return recuperar(estado, deps, { entrada, vigente, error });
  }
};

const entradaDe = (estado, token) => {
  const sesion = sesionDe(todas(estado), token);
  return sesion && estado.entradas.get(sesion.hash);
};

export const contexto = async (estado, deps, token, { fresh = false } = {}) => {
  const entrada = entradaDe(estado, token);
  if (!entrada) return null;
  const { hash } = entrada.sesion;
  if (!fresh && sigueValiendo(entrada.vigente)) return { user: entrada.vigente.user, accessToken: entrada.vigente.accessToken };
  if (!estado.enCurso.has(hash)) estado.enCurso.set(hash, renovar(estado, deps, entrada).finally(() => estado.enCurso.delete(hash)));
  return estado.enCurso.get(hash);
};

export const revisarPerfil = (estado, token) => {
  const vigente = entradaDe(estado, token)?.vigente;
  if (vigente) vigente.checkedAt = 0;
};

export const salir = async (estado, deps, token) => {
  const entrada = entradaDe(estado, token);
  if (!entrada) return;
  soltar(estado, deps, entrada);
  if (entrada.vigente) await Promise.allSettled([deps.platform.signOut(entrada.vigente.accessToken)]);
};
