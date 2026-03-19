import Progress from '../models/Progress.js'
import History from '../models/History.js'
import Routine from '../models/Routine.js'

export const getSummary = async (req, res) => {
  try {
    const progress = await Progress.findOne({ userId: req.user.id })
    const history = await History.find({ userId: req.user.id })

    const completedRoutines = history.length
    const trainedMinutes = history.reduce(
      (acc, item) => acc + Math.floor((item.actualDurationSeconds || 0) / 60),
      0
    )
    const activeDays = new Set(
      history.map((item) => new Date(item.completedAt).toISOString().split('T')[0])
    ).size

    return res.status(200).json({
      completedRoutines,
      trainedMinutes,
      activeDays,
      progress: progress || {
        weight: null,
        goal: '',
        streak: 0,
      },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener resumen' })
  }
}

export const updateProgress = async (req, res) => {
  try {
    const { weight, goal, streak } = req.body

    const progress = await Progress.findOneAndUpdate(
      { userId: req.user.id },
      {
        userId: req.user.id,
        weight,
        goal,
        streak,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    )

    return res.status(200).json({
      message: 'Progreso actualizado correctamente',
      progress,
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