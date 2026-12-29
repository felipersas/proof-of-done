import { createServer } from "node:http"
import { viewOrder } from "../services/orders.js"

export const app = createServer((request, response) => {
  const customerId = request.headers["x-customer"]
  const match = request.url.match(/^\/orders\/(\w+)$/)
  const result = match && request.method === "GET" ? viewOrder(customerId, match[1]) : { status: 404 }
  response.writeHead(result.status, { "content-type": "application/json" })
  response.end(JSON.stringify(result.order ?? {}))
})

if (process.argv[1]?.endsWith("server.js")) app.listen(process.env.PORT ?? 3000)
