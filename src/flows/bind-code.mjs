export function issueBindCode(store, role, code = '482913') {
  store.bindCodes.set(code, { role, used: false })
  return code
}

export function bindChat(store, chatId, code) {
  const ticket = store.bindCodes.get(code)
  if (!ticket || ticket.used) return { ok: false, text: '绑群码无效' }
  if ([...store.chats.values()].some((chat) => chat.role === ticket.role && chat.chatId !== chatId)) {
    return { ok: false, text: '这个角色已经绑过别的群' }
  }
  ticket.used = true
  store.chats.set(chatId, { chatId, role: ticket.role })
  return { ok: true, text: `已绑定为 ${ticket.role}` }
}
