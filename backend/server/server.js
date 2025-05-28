const express = require('express');
const { spawn } = require('child_process');
const WebSocket = require('ws');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());

const server = app.listen(3001, () => {
    console.log('Server is running on port 3001');
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
    console.log('Client connected');

    const executablePath = path.resolve(__dirname, '../cpp/build/system_monitor');
    console.log('Trying to spawn executable from:', executablePath);
    
    const monitor = spawn(executablePath);
    
    monitor.stdout.on('data', (data) => {
        try {
            const stats = JSON.parse(data.toString());
            ws.send(JSON.stringify(stats));
        } catch (error) {
            console.error('Error parsing system monitor output:', error);
        }
    });

    monitor.stderr.on('data', (data) => {
        console.error(`System monitor error: ${data}`);
    });

    monitor.on('error', (error) => {
        console.error('Failed to start system monitor:', error);
    });

    ws.on('close', () => {
        console.log('Client disconnected');
        monitor.kill();
    });
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
}); 