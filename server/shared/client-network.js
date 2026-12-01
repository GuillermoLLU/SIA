export const clientNetworkError = (code, message, helpUrl = '') =>
  Object.assign(new Error(message), { status: 503, code, ...(code === 'vpn' ? {} : { help: { url: helpUrl } }) });
