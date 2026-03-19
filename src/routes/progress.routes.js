import { Router } from 'express'
import {
  addHistory,
  getHistory,
  getSummary,
  updateProgress,
} from '../controllers/progress.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()

router.get('/summary', protect, getSummary)
router.put('/update', protect, updateProgress)
router.get('/history', protect, getHistory)
router.post('/history', protect, addHistory)

export default router