export const echoOf = (sent, echo) => {
  for (let desde = 0; desde < sent.length; desde += 1) {
    for (let hasta = desde + 1; hasta <= sent.length; hasta += 1) if (sent.slice(desde, hasta).join('\n') === echo) return { desde, hasta };
  }
  return { desde: 0, hasta: 0 };
};
