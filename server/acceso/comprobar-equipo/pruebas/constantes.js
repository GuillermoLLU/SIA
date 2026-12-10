export const LISTO = { status: 200, body: { ok: true } };
export const SIN_VPN = { status: 503, body: { error: 'No estás conectado a la VPN del cliente.', code: 'vpn' } };
export const SIN_CERTIFICADOS = { status: 503, body: { error: 'Faltan los certificados del cliente.', code: 'certs', help: { url: 'https://guia' } } };
export const SIN_LOS_DOS = { status: 503, body: { error: 'Faltan los certificados y la VPN del cliente.', code: 'certs-vpn', help: { url: 'https://guia' } } };
