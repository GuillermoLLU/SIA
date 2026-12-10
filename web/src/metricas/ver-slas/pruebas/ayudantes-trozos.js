export const lasCifras = (html) => html.match(/<kpis>.*?<\/kpis>/s)[0];

export const cuandoPasanAEnCurso = (html) => html.match(/<table class="mt-hm mt-start".*?<\/table>/s)[0];

export const mesAMes = (html) => html.match(/<div class="mt-res-month".*?<\/div>/s)[0];

export const conElMismoTrabajo = (html) => html.match(/<kpico «Dentro del SLA, con el mismo trabajo»[^>]*>/)[0];

export const porTurno = (html) => html.match(/<table class="mt-mx mt-qpivot".*?<\/table>/s)[0];

export const mesAMesComparando = (html) => html.match(/«Mes a mes».*?<\/table>/s)[0];
