export const CHASE_BUTTONS = ['成功', '未到账', '用户未付', '无此单', '金额不符', '暂无法核实']

export function chaseCard(order) {
  return {
    text: `核对 ${order.orderNo} ${order.amountCents} 分`,
    buttons: CHASE_BUTTONS,
  }
}

export function applyChaseChoice(order, choice) {
  const status = {
    成功: 'succeeded',
    未到账: 'unreceived',
    用户未付: 'unpaid',
    无此单: 'missing',
    金额不符: 'amount_mismatch',
    暂无法核实: 'unknown',
  }[choice]
  if (!status) return { ok: false, text: '未知按钮' }
  order.status = status
  return { ok: true, text: `${order.orderNo} → ${status}` }
}
