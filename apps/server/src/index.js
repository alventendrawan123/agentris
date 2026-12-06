import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import routes from './routes/index.js'
import errorHandler from './middlewares/error.js'

const app = express()
const HOST = process.env.HOST
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Agentris API is running' })
})

app.use('/api', routes)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on http://${HOST}:${PORT}`)
})
