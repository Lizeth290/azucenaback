import mongoose from 'mongoose'

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    weight: {
      type: Number,
      default: null,
    },
    goal: {
      type: String,
      default: '',
    },
    streak: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('Progress', progressSchema)