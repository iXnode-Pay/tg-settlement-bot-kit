import { parseCommand } from './router/command-parser.mjs'
import { inferOrderNo } from './router/order-infer.mjs'
import { visibleOrder } from './router/chat-rbac.mjs'
import { bindChat } from './flows/bind-code.mjs'
import { formatBalance } from './flows/daily-cut-formatter.mjs'
import { applyChaseChoice, chaseCard } from './flows/upstream-chase.mjs'
import { enqueue } from './outbox/rate-limit-worker.mjs'

export function handleUpdate(store, update) {
  const chat = store.chats.get(update.chatId)
  if (update.callback) {
    const order = store.orders.get(update.callback.orderNo)
    if (!order) return { text: '无此单' }
    const result = applyChaseChoice(order, update.callback.choice)
    if (result.ok) enqueue(store, { chatId: update.replyTo, text: result.text })
    return result
  }

  const command = parseCommand(update.text)
  if (command?.name === 'bind') return bindChat(store, update.chatId, command.arg)
  if (!chat) return { text: '这个群还没绑定' }
  if (command?.name === 'ye') return { text: formatBalance(store.balance) }
  if (command?.name === 'u') return { text: `U ${store.rate.u}` }
  if (command?.name === 'fl') return { text: `费率 ${store.rate.fl}` }
  if (command?.name === 'chatid') return { text: String(update.chatId) }

  const orderNo = command?.name === 'q' ? command.arg : inferOrderNo(update.text)
  if (!orderNo) return { text: '没有认出单号' }
  const order = store.orders.get(orderNo)
  if (!order) return { text: '无此单' }
  if (chat.role === 'merchant') {
    const card = chaseCard(order)
    enqueue(store, { chatId: 'upstream-demo', text: card.text, buttons: card.buttons })
  }
  return { text: JSON.stringify(visibleOrder(order, chat.role)) }
}
