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

    const cppProcess = spawn('/home/avi_umar/Stats/backend/cpp/build/system_monitor');
    console.log('Trying to spawn executable from: /home/avi_umar/Stats/backend/cpp/build/system_monitor');

    // Forward data from C++ to WebSocket client
    cppProcess.stdout.on('data', (data) => {
        ws.send(data.toString());
    });

    cppProcess.stderr.on('data', (data) => {
        console.error(`cppProcess stderr: ${data}`);
    });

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

    ws.on('message', (message) => {
    try {
    const data = JSON.parse(message);

    // Check for our new message type
    if (data.type === 'KILL_PROCESS' && data.pid) {
            const pid = data.pid.toString();
            console.log(`Received kill request for PID: ${pid}`);

            // Use 'spawn' to securely kill the process
            // We use 'kill -9' for a force-kill
            const killProcess = spawn('kill', ['-9', pid]);

            killProcess.on('close', (code) => {
            console.log(`'kill -9 ${pid}' process exited with code ${code}`);
            });
            
            killProcess.stderr.on('data', (err) => {
            console.error(`Error killing process ${pid}: ${err}`);
            });
        }
        } catch (e) {
        console.error('Failed to parse message or invalid format:', e);
        }
    });
    ws.on('close', () => {
    console.log('Client disconnected');
    cppProcess.kill(); // Kill the C++ process when client disconnects
    });

    cppProcess.on('close', (code) => {
        console.log(`C++ process exited with code ${code}`);
    });
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
}); 