import 'dotenv/config'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import routes from './routes/index.js'
import { NotFoundError } from './exceptions/index.js'
import errorHandler from './middlewares/error.js'

const app = express()
const HOST = process.env.HOST || 'localhost'
const PORT = process.env.PORT || 3000
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

app.use(cors({ origin: CLIENT_URL, credentials: true }))
app.use(express.json())
app.use(cookieParser())

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Agentris API is running' })
})

app.use('/api', routes)

app.use((req, res, next) => {
  next(new NotFoundError('Resource tidak ditemukan'))
})

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on http://${HOST}:${PORT}`)
})
