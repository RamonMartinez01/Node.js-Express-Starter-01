// src/config/database.js
import { setTimeout as delay } from 'node:timers/promises';
import { Sequelize } from 'sequelize';
import { env } from './env.js';

export const sequelize = new Sequelize(env.db.url, {
  dialect: env.db.dialect,
  logging: env.isDevelopment ? console.log : false,
  dialectOptions: env.db.ssl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : {},
  // Valores por defecto para tablas nuevas.
  // Para tablas existentes (legacy), sobrescribe timestamps/freezeTableName en cada modelo.
  define: {
    underscored: true,
    timestamps: true,
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

export const connectDatabase = async ({ maxRetries = 5, retryDelayMs = 3000 } = {}) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await sequelize.authenticate();
      console.log('✅ Conexión a PostgreSQL establecida correctamente.');
      return true;
    } catch (error) {
      console.error(
        `⚠️ Intento ${attempt}/${maxRetries} fallido al conectar con PostgreSQL: ${error.message}`
      );

      if (attempt === maxRetries) {
        throw new Error('❌ Se agotaron los reintentos de conexión a la base de datos.');
      }

      await delay(retryDelayMs);
    }
  }
};

export const closeDatabase = async () => {
  await sequelize.close();
  console.log('🔌 Pool de conexiones a PostgreSQL cerrado.');
};