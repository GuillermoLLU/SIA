import { autenticacionCon, servir } from '../../compartido/pruebas/ayudantes.js';
import { rutaComprobarEquipo, rutaEntrar, rutaSesionGuardada } from '../rutas.js';
import { crearComprobacionEquipo } from '../comprobar-equipo.js';

export const montarEntrada = async (t) => {
  const sesion = autenticacionCon(t);
  const entradas = [];
  const url = await servir(t, rutaEntrar(sesion.autenticacion, async (token) => { entradas.push(token); }));
  return { ...sesion, url, entradas };
};

export const montarSesionGuardada = async (t) => {
  const sesion = autenticacionCon(t);
  const entradas = [];
  const url = await servir(t, rutaSesionGuardada(sesion.autenticacion, async (token) => { entradas.push(token); }));
  return { ...sesion, url, entradas };
};

export const comprobacionCon = ({ salud = [async () => ({})], vpn = true, vpnHost = 'jira.x' } = {}) => {
  const registro = [];
  let intento = 0;
  const comprobar = crearComprobacionEquipo({
    platform: { health: async () => { registro.push('health'); return salud[Math.min(intento++, salud.length - 1)](); } },
    refreshCerts: async () => { registro.push('refreshCerts'); },
    onVpn: async (host) => { registro.push(['vpn', host]); return vpn; },
    vpnHost,
  });
  return { registro, comprobar };
};

export const errorCertificados = () => Object.assign(new Error('Faltan los certificados del cliente.'), { status: 503, code: 'certs', help: { url: 'https://guia' } });

export const montarComprobacion = (t, opciones) => servir(t, rutaComprobarEquipo(comprobacionCon(opciones).comprobar));
