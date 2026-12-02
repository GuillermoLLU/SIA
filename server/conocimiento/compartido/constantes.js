export const VISTAS_DE_CLAVE = ['lab', 'links'];
export const PREFIJO_DE_CLAVE = 'SIA · ';
export const NOMBRE_DE_BASE = /^[^\p{Cc}]{1,60}$/u;
export const URL_DE_BASE = /^https:\/\/[a-z0-9.-]{1,253}(:\d{1,5})?$/;
export const CLAVE_PUBLICABLE = /^sb_publishable_[A-Za-z0-9_-]{16,200}$/;
export const TOKEN_DE_GRUPO = /^[\x21-\x2b\x2d-\x7e]{8,200}$/;
export const CLAVE_DE_PODER = /^[\x21-\x2b\x2d-\x7e]{1,1000}$/;
export const NO_ABRE_LA_ADMINISTRACION = 'Tu clave de poder no abre la Administración.';
