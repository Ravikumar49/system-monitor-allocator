import React from 'react';
import { Paper, Typography, Box, List, ListItem, ListItemText } from '@mui/material';

const StatsPanel = ({ stats }) => {
  return (
    <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        System Statistics
      </Typography>
      <List>
        <ListItem>
          <ListItemText
            primary="CPU Usage"
            secondary={`${stats.cpu_usage?.toFixed(2)}%`}
          />
        </ListItem>
        <ListItem>
          <ListItemText
            primary="Memory Usage"
            secondary={`${stats.memory_usage?.toFixed(2)}%`}
          />
        </ListItem>
        <ListItem>
          <ListItemText
            primary="Disk Usage"
            secondary={`${stats.disk_usage?.toFixed(2)}%`}
          />
        </ListItem>
      </List>

      <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
        Top Processes
      </Typography>
      <List>
        {stats.processes?.slice(0, 5).map((process) => (
          <ListItem key={process.pid}>
            <ListItemText
              primary={process.name}
              secondary={`PID: ${process.pid} | Memory: ${(process.memory_usage / 1024).toFixed(2)} MB`}
            />
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};

export default StatsPanel; 