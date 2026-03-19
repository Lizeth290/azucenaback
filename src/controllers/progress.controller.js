import Progress from '../models/Progress.js'
import History from '../models/History.js'
import Routine from '../models/Routine.js'

const normalizeDate = (date) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

const calculateStreak = (history) => {
  if (!Array.isArray(history) || history.length === 0) return 0

  const uniqueDays = [
    ...new Set(
      history.map((item) => normalizeDate(item.completedAt).getTime())
    ),
  ].sort((a, b) => b - a)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const latestDay = uniqueDays[0]

  if (latestDay !== today.getTime() && latestDay !== yesterday.getTime()) {
    return 0
  }

  let streak = 1

  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(uniqueDays[i - 1])
    const current = new Date(uniqueDays[i])

    prev.setDate(prev.getDate() - 1)

    if (prev.getTime() === current.getTime()) {
      streak++
    } else {
      break
    }
  }

  return streak
}

export const getSummary = async (req, res) => {
  try {
    const progress = await Progress.findOne({ userId: req.user.id })
    const history = await History.find({ userId: req.user.id }).sort({ completedAt: -1 })

    const completedRoutines = history.length
    const trainedMinutes = history.reduce(
      (acc, item) => acc + Math.floor((item.actualDurationSeconds || 0) / 60),
      0
    )

    const activeDays = new Set(
      history.map((item) => normalizeDate(item.completedAt).getTime())
    ).size

    const streak = calculateStreak(history)

    return res.status(200).json({
      completedRoutines,
      trainedMinutes,
      activeDays,
      progress: {
        weight: progress?.weight ?? null,
        goal: progress?.goal ?? '',
        streak,
      },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener resumen' })
  }
}

export const updateProgress = async (req, res) => {
  try {
    const { weight, goal } = req.body

    const progress = await Progress.findOneAndUpdate(
      { userId: req.user.id },
      {
        userId: req.user.id,
        weight,
        goal,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    )

    return res.status(200).json({
      message: 'Progreso actualizado correctamente',
      progress: {
        weight: progress.weight,
        goal: progress.goal,
      },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Error al actualizar progreso' })
  }
}

export const getHistory = async (req, res) => {
  try {
    const history = await History.find({ userId: req.user.id }).sort({ completedAt: -1 })
    return res.status(200).json(history)
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener historial' })
  }
}

export const addHistory = async (req, res) => {
  try {
    const {
      routineId,
      actualDurationSeconds = 0,
      completedExercises = 0,
    } = req.body

    if (!routineId) {
      return res.status(400).json({ message: 'routineId es obligatorio' })
    }

    const routine = await Routine.findById(routineId)
    if (!routine) {
      return res.status(404).json({ message: 'Rutina no encontrada' })
    }

    const history = await History.create({
      userId: req.user.id,
      routineId: routine._id,
      title: routine.title,
      estimatedDuration: routine.estimatedDuration,
      actualDurationSeconds,
      completedExercises,
    })

    return res.status(201).json({
      message: 'Entrenamiento guardado en historial',
      history,
    })
  } catch (error) {
    return res.status(500).json({ message: 'Error al guardar historial' })
  }
}