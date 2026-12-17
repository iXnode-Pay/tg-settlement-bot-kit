import { timingSafeEqual } from 'node:crypto'

export function verifyWebhookSecret(headerValue, expected) {
  const given = Buffer.from(String(headerValue ?? ''))
  const want = Buffer.from(String(expected))
  if (given.length !== want.length) return false
  return timingSafeEqual(given, want)
}
