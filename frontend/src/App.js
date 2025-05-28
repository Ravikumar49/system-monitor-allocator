import React, { useState, useEffect } from 'react';
import { Container, Grid, CssBaseline } from '@mui/material';
import StatsPanel from './components/StatsPanel';
import GraphPanel from './components/GraphPanel';

function App() {
  const [stats, setStats] = useState({});
  const [historicalData, setHistoricalData] = useState([]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3001');

    ws.onmessage = (event) => {
      const newStats = JSON.parse(event.data);
      setStats(newStats);
      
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

    return () => {
      ws.close();
    };
  }, []);

  return (
    <>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <StatsPanel stats={stats} />
          </Grid>
          <Grid item xs={12} md={6}>
            <GraphPanel data={historicalData} />
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

export default App; 