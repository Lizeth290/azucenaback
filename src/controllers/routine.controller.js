import Routine from '../models/Routine.js'

const validateExercises = (exercises = []) => {
  if (!Array.isArray(exercises) || exercises.length === 0) {
    return 'Debes agregar al menos un ejercicio'
  }

  for (const exercise of exercises) {
    if (!exercise.name || !exercise.type || !exercise.sets || exercise.restSeconds === undefined) {
      return 'Cada ejercicio debe incluir nombre, tipo, series y descanso'
    }

    if (!['reps', 'time'].includes(exercise.type)) {
      return 'El tipo de ejercicio debe ser reps o time'
    }

    if (exercise.type === 'reps' && (!exercise.reps || exercise.reps < 1)) {
      return 'Los ejercicios por repeticiones deben incluir reps válidas'
    }

    if (exercise.type === 'time' && (!exercise.durationSeconds || exercise.durationSeconds < 1)) {
      return 'Los ejercicios por tiempo deben incluir durationSeconds válido'
    }
  }

  return null
}

export const createRoutine = async (req, res) => {
  try {
    console.log('BODY RECIBIDO EN CREATE ROUTINE:', req.body)

    const {
      title,
      description,
      level,
      estimatedDuration,
      category,
      exercises,
    } = req.body

    if (!title || !description || !level || !estimatedDuration || !category || !exercises) {
      return res.status(400).json({ message: 'Todos los campos son obligatorios' })
    }

    const exerciseError = validateExercises(exercises)
    if (exerciseError) {
      return res.status(400).json({ message: exerciseError })
    }

    const routine = await Routine.create({
      title,
      description,
      level,
      estimatedDuration,
      category,
      exercises: exercises.map((exercise, index) => ({
        ...exercise,
        order: index + 1,
      })),
      createdBy: req.user.id,
    })

    return res.status(201).json({
      message: 'Rutina creada correctamente',
      routine,
    })
  } catch (error) {
    return res.status(500).json({ message: 'Error al crear rutina' })
  }
}

export const getRoutines = async (req, res) => {
  try {
    const { level, category, duration } = req.query
    const filter = {}

    if (level) filter.level = level
    if (category) filter.category = category
    if (duration) filter.estimatedDuration = { $lte: Number(duration) }

    const routines = await Routine.find(filter).populate('createdBy', 'name email')
    return res.status(200).json(routines)
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener rutinas' })
  }
}

export const getRoutineById = async (req, res) => {
  try {
    const routine = await Routine.findById(req.params.id).populate('createdBy', 'name email')

    if (!routine) {
      return res.status(404).json({ message: 'Rutina no encontrada' })
    }

    return res.status(200).json(routine)
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener rutina' })
  }
}

export const updateRoutine = async (req, res) => {
  try {
    const {
      title,
      description,
      level,
      estimatedDuration,
      category,
      exercises,
    } = req.body

    const routine = await Routine.findById(req.params.id)

    if (!routine) {
      return res.status(404).json({ message: 'Rutina no encontrada' })
    }

    const exerciseError = validateExercises(exercises)
    if (exerciseError) {
      return res.status(400).json({ message: exerciseError })
    }

    const updatedRoutine = await Routine.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        level,
        estimatedDuration,
        category,
        exercises: exercises.map((exercise, index) => ({
          ...exercise,
          order: index + 1,
        })),
      },
      {
        new: true,
        runValidators: true,
      }
    )

    return res.status(200).json({
      message: 'Rutina actualizada correctamente',
      routine: updatedRoutine,
    })
  } catch (error) {
    return res.status(500).json({ message: 'Error al actualizar rutina' })
  }
}

export const deleteRoutine = async (req, res) => {
  try {
    const routine = await Routine.findById(req.params.id)

    if (!routine) {
      return res.status(404).json({ message: 'Rutina no encontrada' })
    }

    await Routine.findByIdAndDelete(req.params.id)

    return res.status(200).json({ message: 'Rutina eliminada correctamente' })
  } catch (error) {
    return res.status(500).json({ message: 'Error al eliminar rutina' })
  }
}