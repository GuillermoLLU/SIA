export const ISSUE = { id: 'INC1', link: 'https://remedy.test/INC1', notes: 'La PDA no conecta', claimedBy: { name: 'Lola' }, assignee: 'Ana' };
export const ESCALADO = { id: 'INC7', owner: 'Rafa', sisu: false };
export const DE_LA_MESA = { id: 'INC5', status: 'ASSIGNED' };
export const MESA = { desk: [DE_LA_MESA, { id: 'INC6' }], escalations: { items: [{ id: 'INC8', owner: 'Eva' }, ESCALADO] } };
export const ENTRADAS = [{ type: 'note' }];
export const MESA_VACIA = { desk: [], escalations: { items: [] } };
export const ASISTENTES = ['resolver', 'escalador', 'divisor', 'llamada', 'traspaso', 'reasignacion', 'contacto', 'reclamacion', 'recurrencia', 'anadirAlGrupo', 'varias', 'criticidad'];
export const CERRADOS = ASISTENTES.map((nombre) => ['cierra', nombre]);
const PICKER = '<div data-pick><input type="hidden" name="quien" value="" data-marca="valor"><button type="button" data-pick-btn aria-expanded="false" data-marca="selector"><span data-pick-label>Elige</span></button><ul hidden data-marca="lista"><li data-pick-opt="u1" data-marca="opcion">Ana</li></ul></div>';
export const VENTANA = `<div class="iss-modal" data-marca="fondo"><form data-marca="formulario"><p data-marca="dentro">Texto</p>${PICKER}<button type="button" data-act-cancel data-marca="cancelar">Cancelar</button></form></div>`;
export const HTML = `<div data-marca="mesa">${VENTANA}</div>`;
export const ABRE = {
  resolve: ['abre', 'resolver', 'INC1', ISSUE.link, 'cerrar'],
  split: ['abre', 'divisor', ISSUE, 'cerrar'],
  call: ['abre', 'llamada', 'INC1', ENTRADAS, ISSUE.notes, 'cerrar'],
  contact: ['abre', 'contacto', 'INC1', 'cerrar'],
  transfer: ['abre', 'traspaso', ISSUE, 'cerrar'],
  priority: ['abre', 'criticidad', ISSUE, 'cerrar'],
  chase: ['abre', 'reclamacion', ISSUE, 'cerrar'],
  recurrence: ['abre', 'recurrencia', ISSUE, 'cerrar'],
  'recurrence-add': ['abre', 'anadirAlGrupo', ISSUE, 'cerrar', 2],
  'recurrence-add-background': ['abre', 'anadirAlGrupo', ISSUE, 'cerrar', 3],
  reassign: ['abre', 'reasignacion', { ...ISSUE, owner: 'Lola' }, 'cerrar'],
};
