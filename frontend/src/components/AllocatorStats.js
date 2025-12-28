import React from 'react';
import { Card, CardContent, Typography, Grid, Box, Paper } from '@mui/material';

// A simple component to render one stat row
const StatRow = ({ label, value }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', p: '4px 0' }}>
    <Typography variant="body1" component="span" sx={{ fontWeight: 'bold' }}>
      {label}:
    </Typography>
    <Typography variant="body1" component="span">
      {value}
    </Typography>
  </Box>
);

// Helper to format bytes into KB/MB
const formatBytes = (bytes) => {
  if (bytes === 0 || !bytes) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const AllocatorStats = ({ stats }) => {
  if (!stats) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Buddy Allocator Internals
          </Typography>
          <Typography>Loading Allocator Stats...</Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Buddy Allocator Internals
        </Typography>
        <StatRow label="Total Managed" value={formatBytes(stats.total_managed)} />
        <StatRow label="Total In Use" value={formatBytes(stats.total_in_use)} />
        <StatRow label="Total Free" value={formatBytes(stats.total_free)} />
        
        <Typography variant="h6" gutterBottom sx={{ mt: 3, mb: 1 }}>
          Free Blocks per Height
        </Typography>
        <Grid container spacing={1}>
          {stats.free_blocks_per_height.map((count, index) => (
            <Grid item xs={1} key={index}>
              <Paper sx={{ textAlign: 'center', p: 1, backgroundColor: '#f9f9f9' }}>
                <Typography variant="caption" display="block" sx={{ color: '#666' }}>
                  H-{12 - index}
                </Typography>
                <Typography variant="h6" component="div">
                  {count}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default AllocatorStats;