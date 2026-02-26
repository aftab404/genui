import express from 'express'
import cors from 'cors'
import { simpleResponse } from './open-ai.js'

const app = express()
const port = 3001

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.post('/chat', async (req, res) => {
  const {input} = req.body
  const response = await simpleResponse(input)
  res.send({output: response.output_text})
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
