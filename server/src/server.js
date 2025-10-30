import express from 'express';
import http from 'http';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

import { connectionMqtt, connectSocket } from './mqtt.js';
import { bodyParser } from './utils.js';
import historyRouter from './api/history.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// console.log(__dirname);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cors());

app.use(express.static(path.join(__dirname, 'dist')));

app.get('/', (req, res) => {
    res.redirect('/menu');
});

app.use('/api/history', historyRouter);

app.get('/monitoring', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.get('/menu', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});


const server = http.createServer(app);
connectionMqtt();
connectSocket(server);

server.listen(port, () => {
    console.log(`Сервер запущен на порту ${port}`);
});