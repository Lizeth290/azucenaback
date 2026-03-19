import dotenv from 'dotenv'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'

dotenv.config()

const seedAdmin = async () => {
  try {
    await connectDB()

    const name = process.env.ADMIN_NAME || 'Administrador'
    const email = process.env.ADMIN_EMAIL
    const password = process.env.ADMIN_PASSWORD

    if (!email || !password) {
      throw new Error(
        'Faltan ADMIN_EMAIL o ADMIN_PASSWORD en el archivo .env'
      )
    }

    const existingAdmin = await User.findOne({ email })

    if (existingAdmin) {
      console.log(`El usuario admin ya existe: ${email}`)
      process.exit(0)
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
    })

    console.log('Admin creado correctamente:')
    console.log({
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    })

    process.exit(0)
  } catch (error) {
    console.error('Error al crear el admin:', error.message)
    process.exit(1)
  } finally {
    await mongoose.connection.close()
  }
}

seedAdmin()