// Cómo rechaza Remedy (AR System) por su API REST: un estado HTTP y una lista
// de mensajes { messageType, messageNumber, messageText, messageAppendedText }.
// Los números son los ARERR de AR System; cuando llegue la API real se cotejan
// con los suyos, para que SIA trate igual un rechazo del falso y uno del real.
const KINDS = {
  AUTH: [401, 623, 'Authentication failed'],
  NO_FORM: [404, 303, 'Form does not exist on server'],
  NOT_FOUND: [404, 302, 'Entry does not exist in database'],
  NO_READ: [403, 353, 'No access to form'],
  NO_WRITE: [403, 353, 'No write access'],
  REQUIRED: [400, 326, 'Required field cannot be blank'],
  BAD_VALUE: [400, 306, 'Value does not fall within the limits specified for the field'],
};

export const remedyError = (kind, appended = null) => {
  const [status, messageNumber, messageText] = KINDS[kind];
  return Object.assign(new Error(messageText), {
    status, kind, messages: [{ messageType: 'ERROR', messageNumber, messageText, messageAppendedText: appended }],
  });
};
