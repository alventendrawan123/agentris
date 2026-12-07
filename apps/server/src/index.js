import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import routes from './routes/index.js'
import errorHandler from './middlewares/error.js'

const app = express()
const HOST = process.env.HOST || 'localhost'
const PORT = process.env.PORT || 3000
const CLIENT_URL = process.env.CLIENT_URL

app.use(cors(CLIENT_URL ? { origin: CLIENT_URL, credentials: true } : undefined))
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Agentris API is running' })
})

app.use('/api', routes)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on http://${HOST}:${PORT}`)
})
