import { findOrder } from "../data/orders.js"

export function viewOrder(customerId, orderId) {
  const order = findOrder(orderId)
  if (!order || order.customerId !== customerId) return { status: 404 }
  return { status: 200, order }
}
