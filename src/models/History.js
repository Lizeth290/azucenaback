import mongoose from 'mongoose'

const historySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    routineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Routine',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    estimatedDuration: {
      type: Number,
      required: true,
    },
    actualDurationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedExercises: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('History', historySchema)