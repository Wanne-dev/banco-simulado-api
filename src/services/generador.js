const axios = require('axios')
const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = path.resolve(__dirname, '../../banco.db')
const db = new sqlite3.Database(dbPath)

let intervalId = null

const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

const nombres = [
  'Juan Perez', 'Maria Gomez', 'Carlos Lopez', 'Ana Martinez', 'Luis Rodriguez',
  'Sofia Fernandez', 'Diego Sanchez', 'Valentina Ruiz', 'Andres Castro', 'Camila Herrera'
]
const telefonosBase = ['300', '301', '302', '303', '304', '305', '310', '311', '312', '313']
const tipos = ['Compra', 'Transferencia', 'Pago Servicio', 'Retiro ATM']
const ciudades = ['Bogota', 'Medellin', 'Cali', 'Barranquilla', 'Bucaramanga', 'Madrid', 'Miami', 'Buenos Aires']
const monedas = ['COP', 'USD', 'EUR']

const getUsuarioActivoAleatorio = () => {
  return new Promise((resolve, reject) => {
    db.get("SELECT id_usuario, nombre_completo, email, telefono FROM usuarios WHERE estado = 'activo' ORDER BY RANDOM() LIMIT 1", (err, row) => {
      if (err) reject(err)
      resolve(row)
    })
  })
}

const getConteoUsuariosActivos = () => {
  return new Promise((resolve, reject) => {
    db.get("SELECT COUNT(*) as total FROM usuarios WHERE estado = 'activo'", (err, row) => {
      if (err) reject(err)
      resolve(row.total)
    })
  })
}

const crearNuevoUsuario = () => {
  return new Promise((resolve, reject) => {
    const nombre = nombres[random(0, nombres.length - 1)]
    const email = `${nombre.toLowerCase().replace(/ /g, '.')}.${random(100, 999)}@email.com`
    const telefono = `${telefonosBase[random(0, telefonosBase.length - 1)]}${random(1000000, 9999999)}`
    
    db.run("INSERT INTO usuarios (nombre_completo, email, telefono, estado) VALUES (?, ?, ?, 'activo')", [nombre, email, telefono], function(err) {
      if (err) reject(err)
      resolve(this.lastID)
    })
  })
}

const inactivarUsuario = (id_usuario) => {
  return new Promise((resolve, reject) => {
    db.run("UPDATE usuarios SET estado = 'inactivo' WHERE id_usuario = ?", [id_usuario], (err) => {
      if (err) reject(err)
      resolve()
    })
  })
}

const gestionarUsuarios = async () => {
  const total = await getConteoUsuariosActivos()
  
  if (total < 200) {
    const crear = random(1, 10)
    console.log(`Usuarios activos: ${total}. Creando ${crear} nuevos...`)
    for (let i = 0; i < crear; i++) {
      await crearNuevoUsuario()
    }
  } else if (total > 1500) {
    const inactivar = random(1, 20)
    console.log(`Usuarios activos: ${total}. Inactivando ${inactivar}...`)
    for (let i = 0; i < inactivar; i++) {
      const usuariosViejos = await new Promise((resolve) => {
        db.all("SELECT id_usuario FROM usuarios WHERE estado = 'activo' ORDER BY fecha_registro ASC LIMIT 1", (err, rows) => {
          resolve(rows)
        })
      })
      if (usuariosViejos.length > 0) {
        await inactivarUsuario(usuariosViejos[0].id_usuario)
      }
    }
  }
}

const generarUnaTransaccion = async () => {
  await gestionarUsuarios()
  
  const usuario = await getUsuarioActivoAleatorio()
  if (!usuario) return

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
    id_cliente: usuario.id_usuario,
    nombre_completo: usuario.nombre_completo,
    email: usuario.email,
    telefono: usuario.telefono,
    pais: pais,
    ciudad: ciudad,
    tipo_transaccion: tipo,
    monto: Math.round(monto),
    moneda: moneda,
    cuenta_destino: cuentaDestino
  }

  console.log(`[${new Date().toLocaleTimeString()}] ${usuario.nombre_completo} - ${tipo} - ${Math.round(monto).toLocaleString()} ${moneda} - ${ciudad}, ${pais}`)

  try {
    await axios.post(`${process.env.TRIDA_API_URL}/api/transacciones`, transaccion, {
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    if (error.response?.status !== 404) {
      console.log(`Error: ${error.message}`)
    }
  }
}

const iniciarGenerador = () => {
  if (intervalId) clearInterval(intervalId)
  console.log('Generador iniciado (cada 45 segundos)')
  setTimeout(() => {
    generarUnaTransaccion()
    intervalId = setInterval(generarUnaTransaccion, 45000)
  }, 2000)
}

module.exports = { iniciarGenerador, generarUnaTransaccion }