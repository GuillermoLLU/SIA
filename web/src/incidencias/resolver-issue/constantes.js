const PREGUNTA = { text: true, group: 'Mensaje al centro', empty: 'Responde a la pregunta para seguir', brief: 'La respuesta es muy breve', noun: 'La respuesta' };

export const PASOS = [
  { n: 1, title: 'Nota interna', field: 'note', text: true, empty: 'Completa la descripción para seguir', brief: 'La nota es muy breve', noun: 'La descripción' },
  { n: 2, title: 'Causa', field: 'what', ...PREGUNTA },
  { n: 3, title: 'Solución', field: 'how', ...PREGUNTA },
  { n: 4, title: 'Prevención', field: 'prevent', ...PREGUNTA },
  { n: 5, title: 'Informe' },
];
export const ULTIMO = PASOS.length;
export const ETIQUETAS_DE_CAMPO = { note: 'Nota interna de resolución', what: '¿Qué ha ocurrido?', how: '¿Cómo se ha resuelto?', prevent: '¿Qué se hará para que no se repita?' };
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
export const TEXTOS_DEL_INFORME = {
  es: { hola: 'Hola,', gracias: 'Gracias y un saludo,', firma: 'Equipo de soporte', what: 'Qué ha ocurrido', how: 'Cómo se ha resuelto', prevent: 'Qué se hará para que no se repita', att: 'Adjunto', imagen: 'imagen', imagenes: 'imágenes' },
  en: { hola: 'Hello,', gracias: 'Thank you and best regards,', firma: 'Support team', what: 'What happened', how: 'How it was solved', prevent: 'What we will do to prevent it', att: 'Attachment', imagen: 'image', imagenes: 'images' },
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
export const RESUELTA = 'Resuelta en Remedy (acción adicional innecesaria), con la nota [RESOLUCION] y el mensaje de resolución al centro (nota pública).';
export const RESUELTA_EN_SIA = 'Resuelta, con la nota [RESOLUCION] y el mensaje de resolución al centro (nota pública). Sin Remedy conectado, se queda en SIA.';
export const SIN_INFORME = 'Falta el mensaje al centro: escríbelo o vuelve al texto de la IA.';
export const DEMASIADAS = `Como mucho ${MAX_IMAGENES} imágenes por resolución.`;
export const MUY_GRANDE = 'Una imagen pasa de 15 MB: elige otra más pequeña.';
export const PDF_BLOQUEADO = 'El navegador ha bloqueado la ventana del PDF.';
export const CON_AYUDA = 'Se lanzaría un comando al chat para ayudar con la resolución.';
export const SE_GUARDA_SOLO = 'El borrador se guarda solo mientras escribes';
export const ESTILO_DEL_PDF = `body { margin: 40px; font: 14px/1.5 Helvetica, Arial, sans-serif; color: #000; } h1 { font-size: 20px; } h2 { margin: 28px 0 10px; font-size: 16px; }
      h5 { margin: 14px 0 4px; font-size: 11px; letter-spacing: .04em; text-transform: uppercase; color: #757575; } p { margin: 0 0 8px; white-space: pre-wrap; }
      .rv-rep-att { display: flex; align-items: center; gap: 10px; margin-top: 12px; } .rv-rep-att svg { width: 20px; height: 20px; } .rv-rep-att b { display: block; font-size: 13px; } .rv-rep-att small { font-size: 11px; color: #757575; }`;
// al resolver una de un escalado ya resuelto del que dependen más: ¿seguir con el grupo? (Escape o «No»: a la mesa)
export const PREGUNTA_DEL_GRUPO = { title: '¿Seguir resolviendo el grupo?', centered: true, okLabel: 'Ir a la siguiente', cancelLabel: 'No, volver a la mesa' };
