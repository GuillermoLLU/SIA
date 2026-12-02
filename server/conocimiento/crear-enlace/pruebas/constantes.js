const PNG = 'data:image/png;base64,iVBORw0KGgo=';
export const NUEVO = { project_id: 1, title: '  Portal  ', url: ' https://portal.test ', image: null, notes: null };
export const VALIDOS = [
  [{ ...NUEVO, title: 'x'.repeat(120) }, { title: 'x'.repeat(120) }],
  [{ ...NUEVO, title: '😀'.repeat(120) }, { title: '😀'.repeat(120) }],
  [{ ...NUEVO, url: `https://${'a'.repeat(2040)}` }, { url: `https://${'a'.repeat(2040)}` }],
  [{ ...NUEVO, url: 'HTTP://portal.test' }, { url: 'HTTP://portal.test' }],
  [{ ...NUEVO, image: PNG }, { image: PNG }],
  [{ ...NUEVO, image: 'data:image/svg+xml;base64,PHN2Zz4=' }, { image: 'data:image/svg+xml;base64,PHN2Zz4=' }],
  [{ ...NUEVO, image: `data:image/webp;base64,${'a'.repeat(3_000_000 - 23)}` }, { image: `data:image/webp;base64,${'a'.repeat(3_000_000 - 23)}` }],
  [{ ...NUEVO, image: '' }, { image: null }],
  [{ ...NUEVO, notes: '**ojo**' }, { notes: '**ojo**' }],
  [{ ...NUEVO, notes: 'n'.repeat(10_000) }, { notes: 'n'.repeat(10_000) }],
  [{ ...NUEVO, notes: '' }, { notes: null }],
];
export const NO_VALIDOS = [
  [{ ...NUEVO, title: undefined }, 'el título no puede estar vacío'],
  [{ ...NUEVO, title: '   ' }, 'el título no puede estar vacío'],
  [{ ...NUEVO, title: 120 }, 'el título no puede estar vacío'],
  [{ ...NUEVO, title: 'x'.repeat(121) }, 'el título no puede pasar de 120 caracteres'],
  [{ ...NUEVO, url: undefined }, 'la URL tiene que empezar por http:// o https://'],
  [{ ...NUEVO, url: 'javascript:alert(1)' }, 'la URL tiene que empezar por http:// o https://'],
  [{ ...NUEVO, url: 'https://' }, 'la URL tiene que empezar por http:// o https://'],
  [{ ...NUEVO, url: ` xhttps://portal.test` }, 'la URL tiene que empezar por http:// o https://'],
  [{ ...NUEVO, url: `https://${'a'.repeat(2041)}` }, 'la URL no puede pasar de 2048 caracteres'],
  [{ ...NUEVO, image: 'https://otra.test/logo.png' }, 'la imagen no es válida'],
  [{ ...NUEVO, image: 'data:text/html;base64,PGI+' }, 'la imagen no es válida'],
  [{ ...NUEVO, image: `x${PNG}` }, 'la imagen no es válida'],
  [{ ...NUEVO, image: 5 }, 'la imagen no es válida'],
  [{ ...NUEVO, image: [PNG] }, 'la imagen no es válida'],
  [{ ...NUEVO, image: `data:image/webp;base64,${'a'.repeat(3_000_000 - 22)}` }, 'la imagen pesa demasiado (máx. ~2 MB)'],
  [{ ...NUEVO, notes: 'n'.repeat(10_001) }, 'las notas no pueden pasar de 10000 caracteres'],
  [{ ...NUEVO, notes: ['nota'] }, 'las notas no pueden pasar de 10000 caracteres'],
];
export const SIN_ACCESO = ['1', 3, undefined, null, 1.5];
export const REPETIDOS = ['Jira', 'jira', '  JIRA  '];
export const SIN_ACCESO_AL_CONOCIMIENTO = 'Sin acceso a ese conocimiento.';
export const TITULO_REPETIDO = 'Ya hay un enlace con ese título en ese conocimiento.';
