const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const bcrypt = require('bcryptjs')
const { initDB, getDB } = require('./database/init')
const { iniciarGenerador } = require('./services/generador')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// Middlewares
app.use(cors())
app.use(express.json())

// ============================================
// VALIDACIÓN DE API KEY CIFRADA
// ============================================
const HASH_VALIDO = process.env.API_KEY_HASH

if (!HASH_VALIDO) {
  console.error('❌ ERROR: No se ha definido API_KEY_HASH en el archivo .env')
  console.log('🔧 Genera un hash con: node -e "const bcrypt = require(\'bcryptjs\'); console.log(bcrypt.hashSync(\'tu_clave_secreta\', 10))"')
  process.exit(1)
}

const verificarApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key']
  
  if (!apiKey) {
    return res.status(401).json({ error: 'API Key no proporcionada' })
  }
  
  const esValida = bcrypt.compareSync(apiKey, HASH_VALIDO)
  
  if (!esValida) {
    return res.status(403).json({ error: 'API Key inválida' })
  }
  
  next()
}

// ============================================
// ENDPOINTS PROTEGIDOS
// ============================================

// Obtener todos los usuarios activos
app.get('/api/usuarios', verificarApiKey, (req, res) => {
  const db = getDB()
  db.all("SELECT id_usuario, nombre_completo, email, telefono, fecha_registro, estado FROM usuarios WHERE estado = 'activo'", (err, rows) => {
    if (err) {
      console.error('Error al obtener usuarios:', err)
      return res.status(500).json({ error: 'Error interno del servidor' })
    }
    res.json({ 
      success: true, 
      usuarios: rows, 
      total: rows.length 
    })
  })
})

// Obtener transacciones recientes
app.get('/api/transacciones', verificarApiKey, (req, res) => {
  const db = getDB()
  const limit = parseInt(req.query.limit) || 50
  
  db.all(`
    SELECT 
      t.id_transaccion,
      t.tipo,
      t.monto,
      t.ubicacion_ciudad,
      t.ubicacion_pais,
      t.dispositivo_tipo,
      t.fecha_transaccion,
      u.id_usuario,
      u.nombre_completo,
      u.email,
      c.numero_cuenta,
      c.numero_tarjeta,
      b.nombre as banco
    FROM transacciones_internas t
    JOIN cuentas c ON c.id_cuenta = t.id_cuenta_origen
    JOIN usuarios u ON u.id_usuario = c.id_usuario
    JOIN bancos b ON b.id_banco = c.id_banco
    ORDER BY t.fecha_transaccion DESC
    LIMIT ?
  `, [limit], (err, rows) => {
    if (err) {
      console.error('Error al obtener transacciones:', err)
      return res.status(500).json({ error: 'Error interno del servidor' })
    }
    res.json({ 
      success: true, 
      transacciones: rows, 
      total: rows.length 
    })
  })
})

// Obtener cuentas de un usuario específico
app.get('/api/usuarios/:id/cuentas', verificarApiKey, (req, res) => {
  const db = getDB()
  const { id } = req.params
  
  db.all(`
    SELECT 
      c.id_cuenta,
      c.numero_cuenta,
      c.numero_tarjeta,
      c.tipo_cuenta,
      c.activa,
      b.id_banco,
      b.nombre as banco,
      b.codigo
    FROM cuentas c
    JOIN bancos b ON b.id_banco = c.id_banco
    WHERE c.id_usuario = ?
  `, [id], (err, rows) => {
    if (err) {
      console.error('Error al obtener cuentas:', err)
      return res.status(500).json({ error: 'Error interno del servidor' })
    }
    res.json({ 
      success: true, 
      cuentas: rows,
      usuario_id: parseInt(id)
    })
  })
})

// Endpoint de salud (sin API Key, solo para verificar servidor)
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Banco Simulado funcionando',
    timestamp: new Date().toISOString()
  })
})

// ============================================
// INICIALIZACIÓN DEL SERVIDOR
// ============================================

// Inicializar base de datos y generador automático
initDB()
iniciarGenerador()

app.listen(PORT, () => {
  console.log(`✅ Banco Simulado corriendo en http://localhost:${PORT}`)
  console.log(`🔐 Endpoints protegidos requieren API Key en header 'x-api-key'`)
  console.log(`📊 Generador automático activo (cada 45 segundos)`)
})