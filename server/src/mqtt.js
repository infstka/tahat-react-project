import { Server } from 'socket.io';
import mqtt from 'mqtt';
import { connect } from './utils.js';
import dotenv from 'dotenv';
dotenv.config();

let mqttClient;
let io;

const connectSocket = async (server) => {
    io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL || "http://localhost:3001",
            methods: ["GET", "POST"],
        }
    });

    io.on('connection', (socket) => {
        console.log('Новый клиент подключен');

        socket.on('disconnect', () => {
          console.log('A client disconnected');
        });
    });
};

const connectionMqtt = async () => {
    try {
        const client = await createClient();
        client.on('connect', () => {
            console.log('Connected to MQTT Broker');
        });
        
        client.on('close', () => {
            console.log('Disconnected from MQTT Broker');
        });
    
        client.on('message', async (topic, message) => {
            try {
                console.log(`Received message on topic ${topic}: ${message.toString()}`);
                const connection = await connect();
                const notif = {
                    topic: topic,
                    value: message.toString(),
                    created_at: new Date()
                };

                const [result] = await connection.execute(
                    'INSERT INTO History (topic, value, created_at) VALUES (?, ?, ?)', 
                    [notif.topic, notif.value, notif.created_at]
                );

                console.log(result);
                notif.id = result.insertId;

                io.emit('notification', notif);
                await connection.end();
            } catch (error) {
                console.error('Create notification error:', error);
            }
        });
    } catch (error) {
        console.error('MQTT connection error:', error);
    }
};

const createClient = async () => {
    try {
        if (mqttClient) {
            mqttClient.end();
        }

        const options = {
            host: process.env.MQTT_HOST || 'localhost', 
            port: process.env.MQTT_PORT || '1883',
            username: process.env.MQTT_USERNAME || '',
            password: process.env.MQTT_PASSWORD || '',
            reconnectPeriod: 1000,
            connectTimeout: 30 * 1000,
            keepalive: 60 
        };
        mqttClient = mqtt.connect(options);
        mqttClient.subscribe('Test');

        const topicsJson = process.env.TOPICS || '[]';
        const topics = JSON.parse(topicsJson);
        
        for (const topic of topics) {
            console.log(`Subscribed to topic: ${topic}`);
            mqttClient.subscribe(topic);
        }

        return mqttClient;
    } catch (error) {
        console.error('MQTT connection error:', error);
    }
};

const getMqttClient = () => mqttClient;

export { connectionMqtt, getMqttClient, connectSocket };
