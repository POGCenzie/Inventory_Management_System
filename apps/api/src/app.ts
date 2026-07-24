import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { inventoryRouter } from './routes/inventory.routes.js'
import { requestContext } from './middleware/request-context.js'
import { errorHandler } from './middleware/error-handler.js'

export function createApp() {
  const app = express()
  app.use(helmet())
  app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
  app.use(express.json({ limit: '1mb' }))
  app.get('/health', (_request, response) => response.json({ status: 'ok', service: 'stock-ledgerable-api', timestamp: new Date().toISOString() }))
  app.use('/api/v1', requestContext, inventoryRouter)
  app.use(errorHandler)
  return app
}
