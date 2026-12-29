const orders = new Map([
  ["o1", { id: "o1", customerId: "ana", item: "mug", quantity: 2, status: "paid" }],
  ["o2", { id: "o2", customerId: "bia", item: "mug", quantity: 1, status: "shipped" }],
])
const stock = new Map([["mug", 10]])

export const findOrder = (id) => orders.get(id)
export const saveOrder = (order) => orders.set(order.id, order)
export const getStock = (item) => stock.get(item)
export const setStock = (item, quantity) => stock.set(item, quantity)
