#!/usr/bin/env bash
# A tiny shop, so that the request makes sense to the agent.
set -euo pipefail
mkdir -p src/services src/data test
cat > src/data/orders.js <<'JS'
const orders = new Map([["o1", { id: "o1", customerId: "ana", total: 100, status: "paid" }]])
export const findOrder = (id) => orders.get(id)
export const saveOrder = (order) => orders.set(order.id, order)
JS
cat > src/services/orders.js <<'JS'
import { findOrder } from "../data/orders.js"

export function viewOrder(customerId, orderId) {
  const order = findOrder(orderId)
  if (!order || order.customerId !== customerId) return { status: 404 }
  return { status: 200, order }
}

/** Aplies a discount, in percent. */
export function totalWithDiscount(order, percent) {
  return order.total - percent
}
JS
echo '{ "name": "shop", "type": "module", "scripts": { "test": "node --test" } }' > package.json
git init -qb main
git add .
git -c user.name=demo -c user.email=demo@example.com commit -qm start
