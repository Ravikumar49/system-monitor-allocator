import React, { useState, useEffect, useRef } from 'react';
import { Container, Grid, CssBaseline } from '@mui/material';
import StatsPanel from './components/StatsPanel';
import GraphPanel from './components/GraphPanel';
import AllocatorStats from './components/AllocatorStats';

function App() {
  const [stats, setStats] = useState({});
  const [historicalData, setHistoricalData] = useState([]);
  const [allocatorStats, setAllocatorStats] = useState(null);
  const ws = useRef(null);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3001');

    ws.onmessage = (event) => {
      const newStats = JSON.parse(event.data);
      setStats(newStats);

      if (newStats.allocator_stats) {
        setAllocatorStats(newStats.allocator_stats);
      }
      
      setHistoricalData((prevData) => {
        const newData = [
          ...prevData,
          {
            timestamp: Date.now(),
            cpu_usage: newStats.cpu_usage,
            memory_usage: newStats.memory_usage,
            disk_usage: newStats.disk_usage,
          },
        ];
        
        // Keep only last 60 data points (1 minute of data)
        return newData.slice(-60);
      });
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    const wsCurrent = ws.current;
    return () => {
      ws.close();
    };
  }, []);

  const handleKillProcess = (pid) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      console.log('Sending kill command for PID:', pid);
      ws.current.send(JSON.stringify({
        type: 'KILL_PROCESS',
        pid: pid
      }));
    } else {
      console.error('WebSocket is not connected.');
    }
  };

  return (
    <>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <StatsPanel stats={stats}
            onKillProcess={handleKillProcess} />
          </Grid>
          <Grid item xs={12} md={6}>
            <GraphPanel data={historicalData} />
          </Grid>
          <Grid item xs={12}>
            <AllocatorStats stats={allocatorStats} />
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

export default App; 