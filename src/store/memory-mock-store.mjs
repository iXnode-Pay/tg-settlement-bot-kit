export function createStore() {
  return {
    chats: new Map(),
    bindCodes: new Map(),
    orders: new Map([
      ['M10001', { orderNo: 'M10001', amountCents: '10000', status: 'processing', note: 'demo' }],
    ]),
    balance: { cut: '2026-12-17', availableCents: '250000' },
    rate: { u: '7.20', fl: '0.006' },
    outbox: [],
  }
}
