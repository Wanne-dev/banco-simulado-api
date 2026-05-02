const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const { iniciarGenerador } = require('./services/generador')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

// Endpoint de salud
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Banco Simulado funcionando' })
})

// Iniciar el generador
iniciarGenerador()

app.listen(PORT, () => {
  console.log(`✅ Banco Simulado corriendo en http://localhost:${PORT}`)
})