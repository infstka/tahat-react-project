import bodyParser from 'body-parser';
import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config();

const connect = async () => {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost', 
        database: process.env.DB_NAME || 'vt',
        user: process.env.DB_USERNAME || 'root',
        password: process.env.DB_PASSWORD || '----'       
    });
    return connection;
}

export { fs, path, bodyParser, connect };

