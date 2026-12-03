import { DIALOGO } from '../../../ui/pruebas/constantes-dialogo.js';

export const API_BASE = 'http://bridge.test/api';
export const HTML = `<div data-marca="priorizacion"></div>${DIALOGO}`;
export const CATALOGO = [{ id: 'recent', label: 'Mes en curso' }, { id: 'prio', label: 'Priorizadas' }, { id: 'age', label: 'Más antiguas <primero>' }];
export const BASICA = { id: 'b1', label: 'Regla básica', criteria: ['recent', 'prio'], builtin: true };
export const URGENCIAS = { id: 'u1', label: 'Urgencias <b>', criteria: ['age'], builtin: false };
export const DE_CODIGO = { id: 'basic', label: 'Regla básica', criteria: ['recent'], builtin: true };
export const DE_LA_BASE = { criteria: CATALOGO, rules: [BASICA, URGENCIAS] };
export const CARGA = { 'GET /api/backlog/rules': () => ({ status: 200, body: DE_LA_BASE }) };
export const EDITANDO = { catalogo: CATALOGO, reglas: [BASICA, URGENCIAS], actual: URGENCIAS, borrador: { id: 'u1', name: 'Urgencias <b>', criteria: ['age'] }, error: null, ocupado: false };
export const NUEVA = { ...EDITANDO, actual: null, borrador: { id: null, name: '  ', criteria: [] } };
export const MITADES = [15, 55, 95];
export const NOMBRE_LARGO = `Urgencias ${'x'.repeat(51)}`;
export const NOMBRE_DE_60 = `Urgencias ${'x'.repeat(50)}`;
export const ERROR_DEL_NOMBRE = 'El nombre no puede pasar de 60 caracteres.';
export const SIN_CRITERIOS = 'Añade al menos un criterio.';
export const QUIEN_REPARTE = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Elena', views: ['backlog'] };
