import './config/environment.js'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { createApp } from './app.js'
import { registerSocketServer } from './services/event-bus.js'

const port = Number(process.env.PORT ?? 4000)
const app = createApp()
const server = createServer(app)
const io = new Server(server, { cors: { origin: 'http://localhost:5173', credentials: true } })

io.on('connection', socket => {
  const tenantId = String(socket.handshake.auth.tenantId ?? 'acme-global')
  void socket.join(`tenant:${tenantId}`)
})
registerSocketServer(io)

server.listen(port, () => console.log(`Stock-Ledgerable API listening on http://localhost:${port}`))
