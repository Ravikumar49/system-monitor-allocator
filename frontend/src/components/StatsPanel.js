import React, { useState, useMemo } from 'react';
import { Paper, Typography, Box, List, ListItem, ListItemText, Card, CardContent, Button, ButtonGroup, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const StatsPanel = ({ stats, onKillProcess }) => {
  const [sortKey, setSortKey] = useState('memory_usage');
  const sortedProcesses = useMemo(() => {
    const processes = stats.processes || [];
    
    // Create a new array to avoid mutating the original
    return [...processes].sort((a, b) => {
      if (sortKey === 'name') {
        // Alphabetical sort for name
        return a.name.localeCompare(b.name);
      } else {
        // Numerical sort (descending) for PID and Memory
        return b[sortKey] - a[sortKey];
      }
    });
  }, [stats.processes, sortKey]);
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

      <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>System Statistics</Typography>
        <Typography>CPU Usage: {(stats.cpu_usage || 0).toFixed(2)}%</Typography>
        <Typography>Memory Usage: {(stats.memory_usage || 0).toFixed(2)}%</Typography>
        <Typography>Disk Usage: {(stats.disk_usage || 0).toFixed(2)}%</Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          Top Processes
        </Typography>

        {/* --- ADD THESE SORT BUTTONS --- */}
        <ButtonGroup variant="outlined" size="small" sx={{ mb: 2 }}>
          <Button 
            variant={sortKey === 'memory_usage' ? 'contained' : 'outlined'}
            onClick={() => setSortKey('memory_usage')}
          >
            Sort by Memory
          </Button>
          <Button 
            variant={sortKey === 'pid' ? 'contained' : 'outlined'}
            onClick={() => setSortKey('pid')}
          >
            Sort by PID
          </Button>
          <Button 
            variant={sortKey === 'name' ? 'contained' : 'outlined'}
            onClick={() => setSortKey('name')}
          >
            Sort by Name
          </Button>
        </ButtonGroup>
        {/* --- END OF SORT BUTTONS --- */}

        {/* Render the SORTED list. We'll show the top 15. */}
        {sortedProcesses.slice(0, 15).map((proc) => (
          <Box key={proc.pid} sx={{ mb: 1 }}>
            <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
              PID: {proc.pid} | Name: {proc.name} | Mem: {(proc.memory_usage / 1024).toFixed(2)} MB
            </Typography>
            </Box>
          ))}
        </CardContent>
      </Card>

      <Card>
      <CardContent>
        {/* ... (Stats, Title, Sort Buttons) ... */}
        
        {/* Render the sorted list */}
        {sortedProcesses.slice(0, 15).map((proc) => (
          <Box 
            key={proc.pid} 
            sx={{ 
              mb: 1, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between' 
            }}
          >
            <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
              PID: {proc.pid} | Name: {proc.name} | Mem: {(proc.memory_usage / 1024).toFixed(2)} MB
            </Typography>
            
            {/* --- ADD THIS KILL BUTTON --- */}
            <IconButton 
              color="error" 
              size="small"
              title={`Kill Process ${proc.pid}`}
              onClick={() => onKillProcess(proc.pid)}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
            {/* --- END OF KILL BUTTON --- */}
          </Box>
          ))}
        </CardContent>
      </Card>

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