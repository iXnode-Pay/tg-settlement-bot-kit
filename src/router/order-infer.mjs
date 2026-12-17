const ORDER_NO = /\b[A-Z][A-Z0-9]{5,31}\b/

export function inferOrderNo(text) {
  const match = String(text ?? '').match(ORDER_NO)
  return match ? match[0] : null
}
