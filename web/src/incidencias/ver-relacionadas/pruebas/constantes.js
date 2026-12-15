export const ISSUE = { id: 'INC7' };
export const FAMILIA = {
  parent: { id: 'INC1', status: 'IN_PROGRESS', center: '100537', inPhoto: true },
  children: [
    { id: 'INC7', status: 'ASSIGNED', center: '', inPhoto: true, source: 'sia' },
    { id: 'INC<8>', status: 'PENDING', center: '200', inPhoto: true, source: 'remedy' },
  ],
  backgrounds: [],
};
export const FUERA = { parent: { id: 'INC9', status: null, center: null, inPhoto: false }, children: [{ id: 'INC7', status: 'ASSIGNED', center: '1', inPhoto: true, source: 'sia' }], backgrounds: [] };
export const MESA = '<div data-marca="mesa"></div>';
export const CON_ANTECEDENTES = { parent: { id: 'INC7', status: 'ASSIGNED', center: '1', inPhoto: true }, children: [], backgrounds: [{ id: 'INC<20>', status: 'CLOSED', center: '300', inPhoto: true }, { id: 'INC21', status: null, center: null, inPhoto: false }] };
