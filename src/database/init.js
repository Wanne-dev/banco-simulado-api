const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = path.resolve(__dirname, '../../banco.db')
const db = new sqlite3.Database(dbPath)

const initDB = () => {
  console.log('🔄 Inicializando base de datos...')
  
  db.serialize(() => {
    // BANCOS
    db.run(`CREATE TABLE IF NOT EXISTS bancos (
      id_banco INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre VARCHAR(100) NOT NULL,
      codigo VARCHAR(20) NOT NULL,
      pais VARCHAR(50) DEFAULT 'Colombia'
    )`)

    // USUARIOS
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
      id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_completo VARCHAR(150) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      telefono VARCHAR(20),
      fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
      fecha_ultima_transaccion DATETIME,
      estado VARCHAR(20) DEFAULT 'activo'
    )`)

    // CUENTAS (con todas las columnas necesarias)
    db.run(`CREATE TABLE IF NOT EXISTS cuentas (
      id_cuenta INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      id_banco INTEGER NOT NULL,
      numero_cuenta VARCHAR(20) UNIQUE NOT NULL,
      numero_tarjeta VARCHAR(20),
      tipo_cuenta VARCHAR(20) DEFAULT 'ahorros',
      fecha_apertura DATETIME DEFAULT CURRENT_TIMESTAMP,
      activa BOOLEAN DEFAULT 1,
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
      FOREIGN KEY (id_banco) REFERENCES bancos(id_banco)
    )`)

    // TRANSACCIONES INTERNAS
    db.run(`CREATE TABLE IF NOT EXISTS transacciones_internas (
      id_transaccion INTEGER PRIMARY KEY AUTOINCREMENT,
      id_cuenta_origen INTEGER NOT NULL,
      tipo VARCHAR(50) NOT NULL,
      monto DECIMAL(15,2) NOT NULL,
      ubicacion_ciudad VARCHAR(100),
      ubicacion_pais VARCHAR(50),
      dispositivo_tipo VARCHAR(50),
      fecha_transaccion DATETIME DEFAULT CURRENT_TIMESTAMP,
      enviada_a_trida INTEGER DEFAULT 0,
      FOREIGN KEY (id_cuenta_origen) REFERENCES cuentas(id_cuenta)
    )`)

    // AGREGAR COLUMNA numero_tarjeta SI NO EXISTE (para bases de datos viejas)
    db.run(`ALTER TABLE cuentas ADD COLUMN numero_tarjeta VARCHAR(20)`, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.log('⚠️ Columna numero_tarjeta ya existe o error:', err.message)
      } else if (!err) {
        console.log('✅ Columna numero_tarjeta agregada correctamente')
      }
    })

    // AGREGAR COLUMNA fecha_ultima_transaccion SI NO EXISTE
    db.run(`ALTER TABLE usuarios ADD COLUMN fecha_ultima_transaccion DATETIME`, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        // ignorar
      }
    })

    // ============================================
    // BANCOS COLOMBIANOS
    // ============================================
    const bancos = [
      [1, 'Bancolombia', '007'],
      [2, 'Davivienda', '012'],
      [3, 'Nequi', '147'],
      [4, 'Colpatria', '105'],
      [5, 'BBVA Colombia', '013']
    ]
    bancos.forEach(b => {
      db.run("INSERT OR IGNORE INTO bancos (id_banco, nombre, codigo) VALUES (?, ?, ?)", b)
    })

    // ============================================
    // USUARIOS INICIALES
    // ============================================
    const usuarios = [
      [1, 'Juan Pérez', 'juan.perez@email.com', '3001234567'],
      [2, 'María Gómez', 'maria.gomez@email.com', '3012345678'],
      [3, 'Carlos López', 'carlos.lopez@email.com', '3023456789'],
      [4, 'Ana Martínez', 'ana.martinez@email.com', '3034567890'],
      [5, 'Luis Rodríguez', 'luis.rodriguez@email.com', '3045678901']
    ]
    usuarios.forEach(u => {
      db.run("INSERT OR IGNORE INTO usuarios (id_usuario, nombre_completo, email, telefono) VALUES (?, ?, ?, ?)", u)
    })

    // ============================================
    // CUENTAS INICIALES
    // ============================================
    db.run("INSERT OR IGNORE INTO cuentas (id_cuenta, id_usuario, id_banco, numero_cuenta, numero_tarjeta) VALUES (1, 1, 1, '1001', '4111111111111111')")
    db.run("INSERT OR IGNORE INTO cuentas (id_cuenta, id_usuario, id_banco, numero_cuenta, numero_tarjeta) VALUES (2, 1, 2, '2001', '4222222222222222')")
    db.run("INSERT OR IGNORE INTO cuentas (id_cuenta, id_usuario, id_banco, numero_cuenta, numero_tarjeta) VALUES (3, 2, 1, '1002', '4333333333333333')")
    db.run("INSERT OR IGNORE INTO cuentas (id_cuenta, id_usuario, id_banco, numero_cuenta, numero_tarjeta) VALUES (4, 3, 3, '3001', '4444444444444444')")
    db.run("INSERT OR IGNORE INTO cuentas (id_cuenta, id_usuario, id_banco, numero_cuenta, numero_tarjeta) VALUES (5, 4, 4, '4001', '4555555555555555')")
    db.run("INSERT OR IGNORE INTO cuentas (id_cuenta, id_usuario, id_banco, numero_cuenta, numero_tarjeta) VALUES (6, 5, 5, '5001', '4666666666666666')")
  })

  console.log('✅ Base de datos inicializada')
}

const getDB = () => db

module.exports = { initDB, getDB }