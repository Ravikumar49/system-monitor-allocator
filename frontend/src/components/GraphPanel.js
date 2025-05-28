import React from 'react';
import { Paper, Typography } from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const GraphPanel = ({ data }) => {
  return (
    <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        System Metrics Over Time
      </Typography>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={(time) => new Date(time).toLocaleTimeString()}
          />
          <YAxis />
          <Tooltip
            labelFormatter={(time) => new Date(time).toLocaleTimeString()}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="cpu_usage"
            name="CPU Usage (%)"
            stroke="#8884d8"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="memory_usage"
            name="Memory Usage (%)"
            stroke="#82ca9d"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="disk_usage"
            name="Disk Usage (%)"
            stroke="#ffc658"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </Paper>
  );
};

export default GraphPanel; 