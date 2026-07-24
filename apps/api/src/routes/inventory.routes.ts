import { Router } from 'express'
import { batchCreateSchema, loginSchema, mergePullRequestsSchema, profileUpdateSchema, roomCreateSchema, roomUpdateSchema, stockActionSchema, userCreateSchema, userUpdateSchema } from '@stock-ledgerable/contracts'
import { createBatchController, listBatchesController, recordStockActionController } from '../controllers/inventory.controller.js'
import { loginController } from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requireAdmin } from '../middleware/admin.js'
import { createUserController, listUsersController, updateProfileController, updateUserController } from '../controllers/user.controller.js'
import { createRoomController, listRoomsController, updateRoomController } from '../controllers/room.controller.js'
import { requireIdempotency } from '../middleware/idempotency.js'
import { validateBody } from '../middleware/validate.js'
import { listGitHubPullRequestsController, mergeGitHubPullRequestsController } from '../controllers/github.controller.js'

export const inventoryRouter = Router()

inventoryRouter.post('/auth/login', validateBody(loginSchema), loginController)
inventoryRouter.patch('/profile', requireAuth, validateBody(profileUpdateSchema), updateProfileController)
inventoryRouter.get('/users', requireAuth, requireAdmin, listUsersController)
inventoryRouter.post('/users', requireAuth, requireAdmin, validateBody(userCreateSchema), createUserController)
inventoryRouter.patch('/users/:id', requireAuth, requireAdmin, validateBody(userUpdateSchema), updateUserController)
inventoryRouter.get('/github/pull-requests', requireAuth, requireAdmin, listGitHubPullRequestsController)
inventoryRouter.post('/github/pull-requests/merge-all', requireAuth, requireAdmin, validateBody(mergePullRequestsSchema), mergeGitHubPullRequestsController)
inventoryRouter.get('/rooms', requireAuth, listRoomsController)
inventoryRouter.post('/rooms', requireAuth, validateBody(roomCreateSchema), requireIdempotency, createRoomController)
inventoryRouter.patch('/rooms/:id', requireAuth, validateBody(roomUpdateSchema), updateRoomController)
inventoryRouter.post('/batches', requireAuth, validateBody(batchCreateSchema), requireIdempotency, createBatchController)
inventoryRouter.get('/batches', requireAuth, listBatchesController)
inventoryRouter.post('/stock/action', requireAuth, validateBody(stockActionSchema), requireIdempotency, recordStockActionController)
