// src/config/env.js
import 'dotenv/config';

const buildDatabaseUrl = () => {
    if (process.env.DATABASE_URL) {
        return process.env.DATABASE_URL;
    }

    const requiredDbVars = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
    const missingVars = requiredDbVars.filter((key) => !process.env[key]);

    if (missingVars.length > 0) {
        throw new Error(
            `X Faltan variables de entorno requeridos para la base de datos: ${missingVars.join(', ')}. ` +
            'Define estas variables o proporciona DATABASE_URL en tu archivo .env'
        );
    }

    const dialect = process.env.DB_DIALECT || 'postgres';
    const user = encodeURIComponent(process.env.DB_USER);
    const password = encodeURIComponent(process.env.DB_PASSWORD);
    const host = process.env.DB_HOST;
    const port = process.env.DB_PORT;
    const name = process.env.DB_NAME;

    return `${dialect}://${user}:${password}@${host}:${port}/${name}`;
}

export const env = Object.freeze({
    nodeEnv: process.env.NODE_ENV || 'development',
    isDevelopment: (process.env.NODE_ENV || 'development') === 'development',
    isProduction: process.env.NODE_ENV === 'production',
    port: Number(process.env.PORT) || 8080,
    db: Object.freeze({
        url: buildDatabaseUrl(),
        dialect: process.env.DB_DIALECT || 'postgres',
        ssl: process.env.DB_SSL === 'true',
    }),
});