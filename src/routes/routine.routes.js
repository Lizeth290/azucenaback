import { Router } from 'express'
import {
  createRoutine,
  deleteRoutine,
  getRoutineById,
  getRoutines,
  updateRoutine,
} from '../controllers/routine.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'

const router = Router()

router.get('/', getRoutines)
router.get('/:id', getRoutineById)

router.post('/', protect, authorize('admin'), createRoutine)
router.put('/:id', protect, authorize('admin'), updateRoutine)
router.delete('/:id', protect, authorize('admin'), deleteRoutine)

export default router