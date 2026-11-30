// src/config/config.cjs
require('dotenv').config();

const buildDatabaseUrl = (dbNameOverride) => {
    if (process.env.DASABASE_URL && !dbNameOverride) {
        return process.env.DASABASE_URL;
    }

    const dialect = process.env.DB_DIALECT || 'postgres';
    const user = encodeURIComponent(process.env.DB_USER || 'postgres');
    const password = encodeURIComponent(process.env.DB_PASSWORD || 'postgres');
    const host = process.env.DB_HOST || 'db';
    const port = process.env.DB_PORT || '5432';
    const name = dbNameOverride || process.env.DB_NAME; // esto puede también tener la opción de la base de datos que se está utilizando: || 'node_starter_db';
    // const name = dbNameOverride || process.env.DB_NAME || 'node_starter_db';
    
    return `${dialect}://${user}:${password}@${host}:${port}/${name}`;
};

const sslOptions =
    process.env.DB_SSL === 'true'
        ? {
            ssl: {
                require: true,
                rejectUnauthorized: false,
            },
        }
        : {};
module.exports = {
    development: {
        url: buildDatabaseUrl(),
        dialect: process.env.DB_DIALECT || 'postgres',
        dialectOptions: sslOptions,
        logging: console.log,
    },
    test: {
        url: process.env.DATABASE_URL_TEST || buildDatabaseUrl(`${process.env.DB_NAME || 'node_starter_db'}_test`),
        dialect: process.env.DB_DIALECT || 'postgres',
        dialectOptions: sslOptions,
        logging: false,
    },
    production: {
        url: buildDatabaseUrl(),
        dialect: process.env.DB_DIALECT || 'postgres',
        dialectOptions: sslOptions,
        logging: false,
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000,
        },
    },
}