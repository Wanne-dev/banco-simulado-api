const axios = require('axios')

let intervalId = null

const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

// Usuarios fijos (no necesitas base de datos)
const usuarios = [
  { id: 1, nombre: 'Juan Pérez', email: 'juan@email.com', telefono: '3001234567' },
  { id: 2, nombre: 'Ana Gómez', email: 'ana@email.com', telefono: '3012345678' },
  { id: 3, nombre: 'Carlos López', email: 'carlos@email.com', telefono: '3023456789' },
  { id: 4, nombre: 'María Rodríguez', email: 'maria@email.com', telefono: '3034567890' },
  { id: 5, nombre: 'Luis Fernández', email: 'luis@email.com', telefono: '3045678901' }
]

const tipos = ['Compra', 'Transferencia', 'Pago Servicio', 'Retiro ATM']
const ciudades = ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Madrid', 'Miami', 'Buenos Aires']
const monedas = ['COP', 'USD', 'EUR']

const generarUnaTransaccion = async () => {
  const usuario = usuarios[random(0, usuarios.length - 1)]
  const tipo = tipos[random(0, tipos.length - 1)]
  const ciudad = ciudades[random(0, ciudades.length - 1)]
  const pais = (ciudad === 'Madrid' ? 'España' : (ciudad === 'Miami' ? 'EE.UU.' : (ciudad === 'Buenos Aires' ? 'Argentina' : 'Colombia')))
  const moneda = monedas[random(0, monedas.length - 1)]
  let monto = random(50000, 500000)
  if (pais !== 'Colombia') monto = monto * random(2, 5)
  if (moneda !== 'COP') monto = monto * random(3, 6)
  monto = Math.min(monto, 8000000)
  const cuentaDestino = String(random(10000000, 99999999))

  const transaccion = {
    id_cliente: usuario.id,
    nombre_completo: usuario.nombre,
    email: usuario.email,
    telefono: usuario.telefono,
    pais: pais,
    ciudad: ciudad,
    tipo_transaccion: tipo,
    monto: Math.round(monto),
    moneda: moneda,
    cuenta_destino: cuentaDestino,
    timestamp: new Date().toISOString()
  }

  console.log(`[${new Date().toLocaleTimeString()}] ${usuario.nombre} - ${tipo} - ${Math.round(monto).toLocaleString()} ${moneda} - ${ciudad}`)

  try {
    const url = process.env.TRIDA_API_URL || 'http://localhost:3000'
    await axios.post(`${url}/api/transacciones`, transaccion, {
      headers: { 
        'Content-Type': 'application/json',
        'x-api-key': 'sk_live_mi_clave_super_secreta'
      }
    })
    console.log(`   ✅ Enviada a TriDa`)
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`)
  }
}

const iniciarGenerador = () => {
  if (intervalId) clearInterval(intervalId)
  console.log('🚀 Generador iniciado (cada 45 segundos)')
  setTimeout(() => {
    generarUnaTransaccion()
    intervalId = setInterval(generarUnaTransaccion, 45000)
  }, 2000)
}

module.exports = { iniciarGenerador, generarUnaTransaccion }