const PREGUNTA = { text: true, group: 'Mensaje al centro', empty: 'Responde a la pregunta para seguir', brief: 'La respuesta es muy breve', noun: 'La respuesta' };

export const PASOS = [
  { n: 1, title: 'Nota interna', field: 'note', text: true, empty: 'Completa la descripción para seguir', brief: 'La nota es muy breve', noun: 'La descripción' },
  { n: 2, title: 'Causa', field: 'what', ...PREGUNTA },
  { n: 3, title: 'Solución', field: 'how', ...PREGUNTA },
  { n: 4, title: 'Prevención', field: 'prevent', ...PREGUNTA },
  { n: 5, title: 'Informe', field: 'category', empty: 'Elige la categoría de cierre' },
];
export const ULTIMO = PASOS.length;
export const ETIQUETAS_DE_CAMPO = { category: 'Categoría de cierre', note: 'Nota interna de resolución', what: '¿Qué ha ocurrido?', how: '¿Cómo se ha resuelto?', prevent: '¿Qué se hará para que no se repita?' };
export const PREGUNTAS = [
  { n: 2, name: 'what', label: '¿Qué ha ocurrido?' },
  { n: 3, name: 'how', label: '¿Cómo se ha resuelto?' },
  { n: 4, name: 'prevent', label: '¿Qué se hará para que no se repita?' },
];
export const IDIOMAS = [{ key: 'es', label: 'Español' }, { key: 'en', label: 'English' }];
export const PLENO = { note: 400, what: 250, how: 250, prevent: 250 };
export const MUY_CORTA = 0.15;
export const CORTA = 0.45;
export const NIVELES = { low: 'Muy corta', mid: 'Corta', good: 'Bien', ok: 'Completa' };
export const RESUMEN = [['note', 1, 'Nota interna'], ['what', 2, 'Causa'], ['how', 3, 'Solución'], ['prevent', 4, 'Prevención']];
export const EXTRACTO = 180;
export const FASES = [
  { key: 'read', text: 'Leyendo todo lo que has escrito' },
  { key: 'improve', text: 'Formateando y mejorando respuestas' },
  { key: 'files', text: 'Unificando archivos', ifFiles: true },
  { key: 'draft', text: 'Preparando el borrador' },
];
export const FASES_DE_CIERRE = [
  { key: 'upload', text: 'Subiendo el informe' },
  { key: 'rag', text: 'Actualizando el conocimiento' },
  { key: 'close', text: 'Cerrando la incidencia' },
];
export const RELLENO = ['Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae ligula in nulla fermentum convallis, sed porttitor mauris tincidunt.', 'Praesent ac justo eget lectus elementum facilisis. Donec euismod, nisl at posuere vestibulum, elit urna porta dolor, vel sagittis sapien purus id risus.', 'Curabitur in sem non augue ultrices lacinia. Vivamus efficitur, lorem sit amet varius faucibus, risus purus tempor mauris, non congue metus ipsum sed ante.', 'Sed dictum, massa in luctus venenatis, ligula est hendrerit risus, a interdum velit nibh nec dui. Aliquam erat volutpat.'];
export const SALUDOS = { es: [[14, 'Buenos días:'], [21, 'Buenas tardes:'], [24, 'Buenas noches:']], en: [[12, 'Good morning,'], [18, 'Good afternoon,'], [24, 'Good evening,']] };
export const TEXTOS_DEL_INFORME = {
  es: { bye: 'Un saludo.', what: 'Qué ha ocurrido', how: 'Cómo se ha resuelto', prevent: 'Qué se hará para que no se repita', att: 'Adjunto', imagen: 'imagen', imagenes: 'imágenes' },
  en: { bye: 'Kind regards.', what: 'What happened', how: 'How it was solved', prevent: 'What we will do to prevent it', att: 'Attachment', imagen: 'image', imagenes: 'images' },
};
export const ETIQUETA = /\[imagen(\d+)\]/g;
export const DATO_DE_FICHA = /^\[imagen(\d+)\]$/;
export const MAX_FICHERO = 15 * 1024 * 1024;
export const MAX_IMAGENES = 10;
export const AUTOGUARDADO_MS = 800;
export const CIERRE_MS = 400;
export const IMPRESION_MS = 300;
export const GIF_VACIO = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
export const FORMULARIO = '[data-act-form="resolve"]';
export const SOLO_IMAGENES = 'Solo se adjuntan imágenes.';
export const RESUELTA = 'Informe enviado e incidencia resuelta. Cambia también en Remedy la categoría de cierre: SIA aún no la envía (falta conectar SIGLO).';
export const SIN_INFORME = 'Falta el mensaje al centro: escríbelo o vuelve al texto de la IA.';
export const DEMASIADAS = `Como mucho ${MAX_IMAGENES} imágenes por resolución.`;
export const MUY_GRANDE = 'Una imagen pasa de 15 MB: elige otra más pequeña.';
export const PDF_BLOQUEADO = 'El navegador ha bloqueado la ventana del PDF.';
export const CON_AYUDA = 'Se lanzaría un comando al chat para ayudar con la resolución.';
export const SE_GUARDA_SOLO = 'El borrador se guarda solo mientras escribes';
export const ESTILO_DEL_PDF = `body { margin: 40px; font: 14px/1.5 Helvetica, Arial, sans-serif; color: #000; } h1 { font-size: 20px; } h2 { margin: 28px 0 10px; font-size: 16px; }
      h5 { margin: 14px 0 4px; font-size: 11px; letter-spacing: .04em; text-transform: uppercase; color: #757575; } p { margin: 0 0 8px; white-space: pre-wrap; }
      .rv-rep-att { display: flex; align-items: center; gap: 10px; margin-top: 12px; } .rv-rep-att svg { width: 20px; height: 20px; } .rv-rep-att b { display: block; font-size: 13px; } .rv-rep-att small { font-size: 11px; color: #757575; }`;
export const SIN_ANALIZAR = 'NO ANALIZADA';
export const FALTA_EL_MOTIVO = 'Elige por qué no se analizó';
export const PRODUCTO = [['warehouse', 'Almacén'], ['sga', 'SGA físico'], ['system', 'Sistema'], ['name', 'Producto']];
export const PROPONIENDO = 'SIA está proponiendo una categoría…';
export const RECOMENDADA = 'Recomendada';
export const SIN_PROPUESTA = 'Sin propuesta de SIA';
export const PROPUESTA_FALLIDA = { category: null, reason: 'No se ha podido pedir.' };
