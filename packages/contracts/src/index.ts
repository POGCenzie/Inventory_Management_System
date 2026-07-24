import { z } from 'zod'

export const quantitySchema = z.coerce.number().positive().finite()

export const batchCreateSchema = z.object({
  reference: z.string().min(2).max(80),
  roomId: z.string().uuid(),
  batchCode: z.string().min(2).max(80),
  expiresAt: z.string().date().optional(),
  items: z.array(z.object({
    itemId: z.string().uuid(),
    quantity: quantitySchema,
  })).min(1).max(100),
}).superRefine((value, context) => {
  const ids = value.items.map(item => item.itemId)
  if (new Set(ids).size !== ids.length) context.addIssue({ code: 'custom', path: ['items'], message: 'Each item may appear once per batch' })
})

export const stockActionSchema = z.object({
  action: z.enum(['RECEIVE', 'ROOM_MOVE', 'CORRECTION']),
  reference: z.string().min(2).max(100),
  itemId: z.string().uuid(),
  batchId: z.string().min(1).max(100).optional(),
  fromRoomId: z.string().uuid().optional(),
  toRoomId: z.string().uuid().optional(),
  quantity: z.coerce.number().nonnegative().finite(),
  reason: z.string().min(2).max(500),
}).superRefine((value, context) => {
  if (value.action !== 'CORRECTION' && value.quantity <= 0) {
    context.addIssue({ code: 'custom', path: ['quantity'], message: 'Quantity must be greater than zero' })
  }
  if (value.action === 'ROOM_MOVE' && (!value.fromRoomId || !value.toRoomId)) {
    context.addIssue({ code: 'custom', path: ['toRoomId'], message: 'Both rooms are required for a room move' })
  }
  if (value.action === 'ROOM_MOVE' && value.fromRoomId === value.toRoomId) {
    context.addIssue({ code: 'custom', path: ['toRoomId'], message: 'Source and destination rooms must differ' })
  }
  if (['RECEIVE', 'ROOM_MOVE', 'CORRECTION'].includes(value.action) && !value.batchId) {
    context.addIssue({ code: 'custom', path: ['batchId'], message: 'Select the batch being updated or moved' })
  }
})

export const loginSchema = z.object({
  username: z.string().min(2).max(80),
  password: z.string().min(4).max(120),
})

export const profileUpdateSchema = z.object({
  name: z.string().min(2).max(160),
  email: z.string().email().max(200),
})

export const userCreateSchema = z.object({
  name: z.string().min(2).max(160),
  username: z.string().min(2).max(80),
  email: z.string().email().max(200),
  password: z.string().min(8).max(120),
  role: z.enum(['Admin', 'User']),
})

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  email: z.string().email().max(200).optional(),
  role: z.enum(['Admin', 'User']).optional(),
  isActive: z.boolean().optional(),
}).refine(value => Object.keys(value).length > 0, { message: 'At least one change is required' })

export const roomUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(300).optional(),
})

export const roomCreateSchema = z.object({
  code: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/, 'Use letters, numbers, hyphens or underscores').transform(value => value.toUpperCase()),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(300).default(''),
})

export const mergePullRequestsSchema = z.object({
  pullRequests: z.array(z.object({
    number: z.number().int().positive(),
    headSha: z.string().regex(/^[a-f0-9]{40}$/i, 'A full Git commit SHA is required'),
  })).min(1).max(1000),
})

export type BatchCreateInput = z.infer<typeof batchCreateSchema>
export type StockActionInput = z.infer<typeof stockActionSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>
export type UserCreateInput = z.infer<typeof userCreateSchema>
export type UserUpdateInput = z.infer<typeof userUpdateSchema>
export type RoomUpdateInput = z.infer<typeof roomUpdateSchema>
export type RoomCreateInput = z.infer<typeof roomCreateSchema>
export type MergePullRequestsInput = z.infer<typeof mergePullRequestsSchema>

export interface Product {
  id: string
  sku: string
  name: string
  variant: string
  category: string
  baseUom: string
  onHand: number
  available: number
  locations: number
  status: 'Healthy' | 'Low stock' | 'Out of stock'
  value: number
}

export interface Batch {
  id: string
  batchCode: string
  room: string
  items: BatchItem[]
  receivedAt: string
  expiresAt?: string
  status: 'Active' | 'At risk' | 'Depleted'
}

export interface BatchItem {
  id: string
  itemId: string
  sku: string
  name: string
  initialQuantity: number
  remainingQuantity: number
}

export interface StockMovement {
  id: string
  occurredAt: string
  itemId: string
  itemName: string
  sku: string
  batchCode: string
  action: 'RECEIVE' | 'ROOM_MOVE' | 'CORRECTION'
  quantity: number
  fromRoom?: string
  toRoom?: string
  user: string
  reference: string
  notes: string
}

export interface SystemActivity {
  id: string
  occurredAt: string
  user: string
  role: 'Admin' | 'User'
  action: string
  module: string
  details: string
}

export interface AppNotification {
  id: string
  kind: 'RECEIVED' | 'AT_RISK' | 'OUT_OF_STOCK' | 'ROOM_MOVE'
  title: string
  description: string
  createdAt: string
  read: boolean
  targetAction: 'RECEIVE' | 'CORRECTION' | 'ROOM_MOVE'
}

export interface AuthUser {
  id: string
  name: string
  username: string
  email: string
  role: 'Admin' | 'User'
}

export interface ManagedUser extends AuthUser {
  isActive: boolean
  createdAt: string
  lastLoginAt?: string
}

export interface ManagedRoom {
  id: string
  code: string
  name: string
  description: string
  itemCount: number
  isActive: boolean
}

export interface GitHubPullRequest {
  number: number
  title: string
  htmlUrl: string
  author: string
  headRef: string
  headSha: string
  draft: boolean
  updatedAt: string
}

export interface GitHubPullRequestList {
  repository: string
  baseBranch: string
  mergeMethod: 'merge' | 'squash' | 'rebase'
  pullRequests: GitHubPullRequest[]
}

export interface GitHubMergeResult {
  number: number
  title: string
  merged: boolean
  message: string
  commitSha?: string
}

export interface GitHubMergeReport {
  repository: string
  baseBranch: string
  results: GitHubMergeResult[]
}

export type InventoryEvent =
  | { type: 'inventory.updated'; payload: { itemId: string; available: number; onHand: number } }
  | { type: 'batch.received'; payload: { batchId: string; batchCode: string } }
  | { type: 'movement.created'; payload: { movementId: string; action: StockMovement['action'] } }
