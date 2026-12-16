export function createLocalId(prefix: string): string {
  const randomUUID = globalThis.crypto?.randomUUID
  const suffix = typeof randomUUID === 'function'
    ? randomUUID.call(globalThis.crypto)
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`

  return `${prefix}-${suffix}`
}
