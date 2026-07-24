import type { RequestHandler } from 'express'
import type { RoomCreateInput, RoomUpdateInput } from '@stock-ledgerable/contracts'
import { roomRepository } from '../repositories/room.repository.js'
import { createRoom, updateRoom } from '../services/room.service.js'

export const listRoomsController: RequestHandler = (_request, response) => {
  response.json({ rooms: roomRepository.list() })
}

export const createRoomController: RequestHandler = (request, response, next) => {
  try { response.status(201).json({ room: createRoom(request.authUser!, request.body as RoomCreateInput) }) }
  catch (error) { next(error) }
}

export const updateRoomController: RequestHandler = (request, response, next) => {
  try { response.json({ room: updateRoom(request.authUser!, String(request.params.id), request.body as RoomUpdateInput) }) }
  catch (error) { next(error) }
}
