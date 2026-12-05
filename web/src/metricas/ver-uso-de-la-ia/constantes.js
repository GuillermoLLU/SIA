export const MARCAS_DE_IA = 32 | 64 | 2048 | 4096 | 8192;
export const RESUELTA_POR_LA_IA = 32;
export const FALLOS_DE_IA = 64 | 8192;
export const REVISADA_OK = 4096;
export const IA_OK = 0;
export const IA_CON_FALLO = 1;
export const IA_SIN_REVISAR = 2;
export const SIN_IA = 3;
export const REPARTO = [['Revisada OK', 'ok', 'mt-ia0'], ['Con fallo', 'fail', 'mt-ia1'], ['Sin revisar', 'unrev', 'mt-ia2']];
export const GRUPOS_DEL_TRABAJO = [['Volumen', 1], ['Uso de IA', 3], ['Cómo sale, de las de IA', 2]];
export const GRUPOS_DEL_MES = [['Volumen', [['Recibidas', 'Incidencias recibidas en el mes y su parte del total.']]],
  ['Con IA', [['Incidencias', 'Con alguna marca de IA.'], ['% recib.', 'De lo recibido en el mes.'], ['Personas', 'Personas con alguna incidencia con IA ese mes.']]],
  ['Cómo sale, de las de IA', [['Reparto', 'Revisadas OK, con fallo y sin revisar.'], ['<i class="mt-sw mt-ia0"></i>OK', 'Con revisión humana OK y sin fallo.'],
    ['<i class="mt-sw mt-ia1"></i>Con fallo', 'Con alguna marca de fallo o de revisión no OK.'], ['<i class="mt-sw mt-ia2"></i>Sin revisar', 'Con marca de IA, sin revisión ni fallo.']]],
  ['Lo resuelto con IA', [['Resueltas', ''], ['Media', 'De la apertura a la resolución.'], ['< 24 h', 'Resueltas en menos de 24 horas.'], ['Reabiertas', 'De las de IA, las que volvieron de Resuelta a abierta.']]]];
export const ANCHOS = { Recibidas: 15, Reparto: 10, Media: 9 };
export const COLUMNAS_DEL_MES = GRUPOS_DEL_MES.map(([, c]) => c.map(([l], j) => `<col class="${j ? '' : 'mt-gsep'}" ${ANCHOS[l] ? `style="width:${ANCHOS[l]}%"` : ''}>`).join('')).join('');
export const MODULOS_DE_LA_PERSONA = 15;
export const LOS_PRIMEROS_SERVICIOS = 4;
export const LOS_QUE_MAS = 3;
