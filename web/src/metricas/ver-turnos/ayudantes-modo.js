export const comparandoSistemas = (t) => !!t.ui.ssCmp && !t.m.CMP();

export const soloSisu = (m) => m.S.f.ss?.size === 1 && m.S.f.ss.has(0);
