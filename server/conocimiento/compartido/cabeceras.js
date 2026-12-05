import { headerValue } from '../../shared/credentials.js';

export const siaHeaders = (tokens, powerKey) => ({
  ...(headerValue(tokens) ? { 'x-sia-tokens': headerValue(tokens) } : {}),
  ...(headerValue(powerKey) ? { 'x-sia-power': headerValue(powerKey) } : {}),
});
