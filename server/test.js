import mqtt from 'mqtt';
import dotenv from 'dotenv';
dotenv.config();

const topicsJson = process.env.TOPICS || '[]';
const topics = JSON.parse(topicsJson);

const options = {
    host: process.env.MQTT_HOST || 'localhost', 
    port: process.env.MQTT_PORT || '1883',
    username: process.env.MQTT_USERNAME || '',
    password: process.env.MQTT_PASSWORD || '',
    reconnectPeriod: 1000,
    connectTimeout: 30 * 1000,
    keepalive: 60 
};

const client = mqtt.connect(options);

client.on('connect', () => {
    console.log('Connected to MQTT broker');
    console.log(`Will send data to topics: ${topics.join(', ')}`);
    
    topics.forEach(topic => {
        setInterval(() => {
            const randomValue = Math.floor(Math.random() * 100) + 1;
            
            client.publish(topic, randomValue.toString());
            console.log(`${topic}: ${randomValue}`);
        }, 10000);
    });
    
    console.log('Intervals started for each topic');
});

client.on('error', (error) => {
    console.error('MQTT error:', error);
});

process.on('SIGINT', () => {
    console.log('Stopping MQTT sender...');
    client.end();
    process.exit(0);
});