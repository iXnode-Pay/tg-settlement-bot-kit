import { verifyWebhookSecret } from '../src/webhook/secret-verifier.mjs'
import { createStore } from '../src/store/memory-mock-store.mjs'
import { issueBindCode } from '../src/flows/bind-code.mjs'
import { handleUpdate } from '../src/handle-update.mjs'
import { deliver, enqueue } from '../src/outbox/rate-limit-worker.mjs'

const store = createStore()
const merchantCode = issueBindCode(store, 'merchant', '482913')
const upstreamCode = issueBindCode(store, 'upstream', '193847')

const secretOk = verifyWebhookSecret('demo_webhook_secret', 'demo_webhook_secret')
const secretBad = verifyWebhookSecret('wrong', 'demo_webhook_secret')
const boundMerchant = handleUpdate(store, { chatId: 'merchant-demo', text: `bind ${merchantCode}` })
const boundUpstream = handleUpdate(store, { chatId: 'upstream-demo', text: `bind ${upstreamCode}` })
const balance = handleUpdate(store, { chatId: 'merchant-demo', text: 'ye' })
const fromCaption = handleUpdate(store, { chatId: 'merchant-demo', text: '回单截图 M10001' })
const choice = handleUpdate(store, {
  chatId: 'upstream-demo',
  replyTo: 'merchant-demo',
  callback: { orderNo: 'M10001', choice: '成功' },
})

const rateStore = createStore()
enqueue(rateStore, { chatId: 'merchant-demo', text: '回执' })
let calls = 0
const first = deliver(rateStore, 0, () => {
  calls += 1
  return { ok: false, status: 429, retryAfterMs: 1000 }
})
const tooSoon = deliver(rateStore, 100, () => {
  calls += 1
  return { ok: true }
})
const retried = deliver(rateStore, 1000, () => {
  calls += 1
  return { ok: true }
})

const report = {
  secretOk,
  secretBad,
  boundMerchant: boundMerchant.text,
  boundUpstream: boundUpstream.text,
  balance: balance.text,
  chased: fromCaption.text.includes('M10001'),
  choice: choice.text,
  rateLimit: first.retryAfterMs === 1000 && tooSoon === null && retried.sent === true && calls === 2,
}
console.log(JSON.stringify(report, null, 2))
const pass = report.secretOk && !report.secretBad && report.chased && report.choice === 'M10001 → succeeded' && report.rateLimit
process.exit(pass ? 0 : 1)
