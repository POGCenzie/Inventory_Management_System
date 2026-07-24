import type { RequestHandler } from 'express'
import type { BatchCreateInput, StockActionInput } from '@stock-ledgerable/contracts'
import { createBatch } from '../services/batch.service.js'
import { recordStockAction } from '../services/stock-action.service.js'
import { inventoryRepository } from '../repositories/inventory.repository.js'
import { roomRepository } from '../repositories/room.repository.js'

export const listBatchesController: RequestHandler = (_request, response) => {
  response.json({ batches: inventoryRepository.listBatches().map(batch => ({ ...batch, room: roomRepository.get(batch.roomId)?.name ?? batch.room })) })
}

export const createBatchController: RequestHandler = async (request, response, next) => {
  try { response.status(201).json(await createBatch(request.tenantId, request.authUser?.name ?? 'Unknown user', request.authUser?.role ?? 'User', request.body as BatchCreateInput)) }
  catch (error) { next(error) }
}
export const recordStockActionController: RequestHandler = async (request, response, next) => {
  try { response.status(201).json(await recordStockAction(request.tenantId, request.authUser?.name ?? 'Unknown user', request.authUser?.role ?? 'User', request.body as StockActionInput)) }
  catch (error) { next(error) }
}
