import { sumaDeTramos, susMedianas, todas, totalDeLaMediana } from './ayudantes-barras-de-tiempo.js';
import { deCuantasPasan, marcaDeLaMediana, nada } from './ayudantes-marcas-de-tiempo.js';
import { AYUDA_DE_LA_MEDIA, AYUDA_DE_LA_MEDIANA } from './constantes.js';

export const CON_LA_MEDIA = { titulo: 'medio', palabra: 'de media', clase: '', clave: '', nombreDelTotal: 'MTTR', ayuda: AYUDA_DE_LA_MEDIA, cifras: todas, total: sumaDeTramos, marca: nada, deCuantas: nada };

export const CON_LA_MEDIANA = { titulo: 'mediano', palabra: 'mediana', clase: ' mt-rd-med', clave: '<span><i class="mt-rd-key"></i>Mediana del TTR</span>', nombreDelTotal: 'Mediana del TTR', ayuda: AYUDA_DE_LA_MEDIANA, cifras: susMedianas, total: totalDeLaMediana, marca: marcaDeLaMediana, deCuantas: deCuantasPasan };
