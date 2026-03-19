import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.routes.js'
import routineRoutes from './routes/routine.routes.js'
import progressRoutes from './routes/progress.routes.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'API HomeFit funcionando correctamente' })
})

app.use('/api/auth', authRoutes)
app.use('/api/routines', routineRoutes)
app.use('/api/progress', progressRoutes)

app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' })
})

export default app