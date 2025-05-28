# System Monitor

A real-time system monitoring application with C++ backend and React frontend.

## Prerequisites

- CMake (>= 3.10)
- C++ compiler with C++17 support
- Node.js (>= 14.x)
- npm
- nlohmann-json library (`sudo apt-get install nlohmann-json3-dev`)

## Project Structure

```
system-monitor/
├── backend/
│   ├── cpp/           # C++ system monitor
│   └── server/        # Node.js WebSocket server
└── frontend/          # React frontend
```

## Building and Running

1. Build the C++ backend:
```bash
cd backend/cpp
mkdir build && cd build
cmake ..
make
```

2. Start the Node.js server:
```bash
cd backend/server
npm install
npm start
```

3. Start the React frontend:
```bash
cd frontend
npm install
npm start
```

The application will be available at http://localhost:3000

## Features

- Real-time monitoring of:
  - CPU usage
  - Memory usage
  - Disk usage
  - Process list
- Live updating statistics panel
- Historical data visualization with graphs
- WebSocket-based real-time updates 