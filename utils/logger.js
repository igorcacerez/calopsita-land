const PREFIX = '%c[CALOPSITA]%c'
const STYLE   = 'color:#FF8C00;font-weight:bold'
const RESET   = 'color:inherit'

export const logger = {
  log:   (msg, ...a) => console.log(PREFIX, STYLE, RESET, msg, ...a),
  warn:  (msg, ...a) => console.warn(PREFIX, STYLE, RESET, msg, ...a),
  error: (msg, ...a) => console.error(PREFIX, STYLE, RESET, msg, ...a),
  group: (label)     => console.group(`%c[CALOPSITA] ${label}`, STYLE),
  end:   ()          => console.groupEnd(),
}
