const COMMANDS = new Set(['bind', 'ye', 'q', 'u', 'fl', 'chatid'])

export function parseCommand(text) {
  const raw = String(text ?? '').trim()
  if (!raw || raw.startsWith('/')) return null
  const [name, ...rest] = raw.split(/\s+/)
  if (!COMMANDS.has(name)) return null
  return { name, arg: rest.join(' ') }
}
