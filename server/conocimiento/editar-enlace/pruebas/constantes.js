export const NO_EXISTE = 'ese enlace ya no existe';
export const SIN_ACCESO_AL_ENLACE = 'Sin acceso a ese enlace.';
export const SIN_ACCESO_AL_CONOCIMIENTO = 'Sin acceso a ese conocimiento.';
export const TITULO_REPETIDO = 'Ya hay un enlace con ese título en ese conocimiento.';
export const IDS_NO_VALIDOS = ['0', 'uno', '1.5', '01', 'x1', '1x', '9'.repeat(20)];
export const CON_ID_LARGO = [{ id: 12, project_id: 1, title: 'Doce', url: 'https://doce.test', image: null, notes: null }];
export const AHORA = '2026-12-02T10:00:00.000Z';
const PNG = 'data:image/png;base64,iVBORw0KGgo=';
export const CAMPOS_EN_EL_LIMITE = [
  [{ title: 'x'.repeat(120) }, { title: 'x'.repeat(120) }],
  [{ title: '😀'.repeat(120) }, { title: '😀'.repeat(120) }],
  [{ url: `https://${'a'.repeat(2040)}` }, { url: `https://${'a'.repeat(2040)}` }],
  [{ url: 'HTTP://portal.test' }, { url: 'HTTP://portal.test' }],
  [{ image: PNG }, { image: PNG }],
  [{ image: 'data:image/svg+xml;base64,PHN2Zz4=' }, { image: 'data:image/svg+xml;base64,PHN2Zz4=' }],
  [{ image: `data:image/webp;base64,${'a'.repeat(3_000_000 - 23)}` }, { image: `data:image/webp;base64,${'a'.repeat(3_000_000 - 23)}` }],
  [{ image: '' }, { image: null }],
  [{ notes: '**ojo**' }, { notes: '**ojo**' }],
  [{ notes: 'n'.repeat(10_000) }, { notes: 'n'.repeat(10_000) }],
  [{ notes: '' }, { notes: null }],
];
export const CAMPOS_NO_VALIDOS = [
  [{ title: '   ' }, 'el título no puede estar vacío'],
  [{ title: 120 }, 'el título no puede estar vacío'],
  [{ title: 'x'.repeat(121) }, 'el título no puede pasar de 120 caracteres'],
  [{ url: 'javascript:alert(1)' }, 'la URL tiene que empezar por http:// o https://'],
  [{ url: 'https://' }, 'la URL tiene que empezar por http:// o https://'],
  [{ url: ` xhttps://portal.test` }, 'la URL tiene que empezar por http:// o https://'],
  [{ url: `https://${'a'.repeat(2041)}` }, 'la URL no puede pasar de 2048 caracteres'],
  [{ image: 'https://otra.test/logo.png' }, 'la imagen no es válida'],
  [{ image: 'data:text/html;base64,PGI+' }, 'la imagen no es válida'],
  [{ image: `x${PNG}` }, 'la imagen no es válida'],
  [{ image: 5 }, 'la imagen no es válida'],
  [{ image: [PNG] }, 'la imagen no es válida'],
  [{ image: `data:image/webp;base64,${'a'.repeat(3_000_000 - 22)}` }, 'la imagen pesa demasiado (máx. ~2 MB)'],
  [{ notes: 'n'.repeat(10_001) }, 'las notas no pueden pasar de 10000 caracteres'],
  [{ notes: ['nota'] }, 'las notas no pueden pasar de 10000 caracteres'],
];
export const CON_WIKI = [
  { id: 1, project_id: 1, title: 'Jira', url: 'https://jira.test', image: null, notes: null },
  { id: 4, project_id: 1, title: 'Wiki', url: 'https://wiki.test', image: null, notes: null },
];

