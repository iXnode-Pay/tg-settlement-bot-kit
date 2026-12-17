export function enqueue(store, message) {
  store.outbox.push({ ...message, nextAttemptAt: 0, attempts: 0 })
}

export function deliver(store, now, send) {
  const waiting = store.outbox.find((item) => item.nextAttemptAt <= now && !item.sent)
  if (!waiting) return null
  waiting.attempts += 1
  const result = send(waiting)
  if (result.ok) {
    waiting.sent = true
    return { sent: true, attempts: waiting.attempts }
  }
  if (result.status === 429) {
    waiting.nextAttemptAt = now + result.retryAfterMs
    return { sent: false, retryAfterMs: result.retryAfterMs }
  }
  return { sent: false, status: result.status }
}
