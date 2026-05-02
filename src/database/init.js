const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve(__dirname, '../../banco.db');
const db = new Database(dbPath);

const initDB = () => {
  console.log('🔄 Inicializando base de datos...');
  
  // Crear tablas
  db.exec(`
    CREATE TABLE IF NOT EXISTS bancos (
      id_banco INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre VARCHAR(100) NOT NULL,
      codigo VARCHAR(20) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS usuarios (
      id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_completo VARCHAR(150) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      telefono VARCHAR(20),
      fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
      estado VARCHAR(20) DEFAULT 'activo'
    );

    CREATE TABLE IF NOT EXISTS cuentas (
      id_cuenta INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      id_banco INTEGER NOT NULL,
      numero_cuenta VARCHAR(20) UNIQUE NOT NULL,
      numero_tarjeta VARCHAR(20),
      tipo_cuenta VARCHAR(20) DEFAULT 'ahorros',
      activa BOOLEAN DEFAULT 1,
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
      FOREIGN KEY (id_banco) REFERENCES bancos(id_banco)
    );

    CREATE TABLE IF NOT EXISTS transacciones_internas (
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
    );
  `);

  // Insertar datos de ejemplo
  const insertBanco = db.prepare("INSERT OR IGNORE INTO bancos (id_banco, nombre, codigo) VALUES (?, ?, ?)");
  insertBanco.run(1, 'Bancolombia', '007');
  insertBanco.run(2, 'Davivienda', '012');
  insertBanco.run(3, 'Nequi', '147');

  const insertUsuario = db.prepare("INSERT OR IGNORE INTO usuarios (id_usuario, nombre_completo, email, telefono) VALUES (?, ?, ?, ?)");
  insertUsuario.run(1, 'Juan Pérez', 'juan@email.com', '3001234567');
  insertUsuario.run(2, 'Ana Gómez', 'ana@email.com', '3012345678');
  insertUsuario.run(3, 'Carlos López', 'carlos@email.com', '3023456789');

  const insertCuenta = db.prepare("INSERT OR IGNORE INTO cuentas (id_cuenta, id_usuario, id_banco, numero_cuenta) VALUES (?, ?, ?, ?)");
  insertCuenta.run(1, 1, 1, '1001');
  insertCuenta.run(2, 1, 2, '2001');
  insertCuenta.run(3, 2, 1, '1002');

  console.log('✅ Base de datos inicializada');
};

const getDB = () => db;

module.exports = { initDB, getDB };