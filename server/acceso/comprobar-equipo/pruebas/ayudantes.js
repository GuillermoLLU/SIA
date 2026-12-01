import { servir } from '../../compartido/pruebas/ayudantes.js';
import { rutaComprobarEquipo } from '../rutas.js';

export const montarComprobacion = async (t, { salud = [async () => ({})], vpn = true, vpnHost = 'jira.x' } = {}) => {
  const registro = [];
  let intento = 0;
  const url = await servir(t, rutaComprobarEquipo({
    platform: { health: async () => { registro.push('health'); return salud[Math.min(intento++, salud.length - 1)](); } },
    refreshCerts: async () => { registro.push('refreshCerts'); },
    onVpn: async (host) => { registro.push(['vpn', host]); return vpn; },
    vpnHost,
  }));
  return { url, registro };
};

export const errorCertificados = (help = { url: 'https://guia' }) => Object.assign(new Error('Faltan los certificados del cliente.'), { status: 503, code: 'certs', ...(help ? { help } : {}) });

export const falla = (error) => async () => { throw error; };
