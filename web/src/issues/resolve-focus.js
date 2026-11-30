export const focusIn = (f, n) => (f.querySelector(`[data-rstep="${n}"] :is(.rv-ed, input:checked)`) || f.querySelector(`[data-rstep="${n}"] input`))?.focus({ preventScroll: true });
