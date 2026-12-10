export const HTML = '<span id="sandbox-badge" data-marca="distintivo-del-sandbox" hidden></span><section id="sandbox-card" data-marca="tarjeta-del-sandbox"><span id="sandbox-state" data-marca="estado-del-interruptor"></span><input type="checkbox" id="sandbox-on" data-marca="usar-el-sandbox"><p id="sandbox-detail" data-marca="detalle-del-sandbox"></p><button id="sandbox-check" data-marca="probar-el-sandbox"></button><div id="sandbox-status" data-marca="estado-del-sandbox"></div></section>';
export const SANDBOX = { remedy: { baseUrl: 'http://127.0.0.1:8008', user: 'escritura' }, jira: { baseUrl: 'http://127.0.0.1:8009' } };
export const ENCENDIDO = { sandbox: { on: true, ...SANDBOX } };
export const APAGADO = { sandbox: { on: false, ...SANDBOX } };
