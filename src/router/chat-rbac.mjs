export function visibleOrder(order, role) {
  if (role === 'merchant') {
    return { orderNo: order.orderNo, amountCents: order.amountCents, status: order.status }
  }
  if (role === 'upstream') {
    return { orderNo: order.orderNo, amountCents: order.amountCents, status: order.status }
  }
  return { orderNo: order.orderNo, amountCents: order.amountCents, status: order.status, note: order.note }
}
