import React from 'react';
import { Typography, Paper, Box } from '@mui/material';

function Attendance() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Attendance Tracking
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Attendance management interface coming soon. This will allow you to:
        </Typography>
        <ul>
          <li>Mark daily attendance</li>
          <li>View attendance records</li>
          <li>Generate attendance reports</li>
          <li>Track attendance percentages</li>
          <li>Send notifications for low attendance</li>
        </ul>
      </Paper>
    </Box>
  );
}

export default Attendance;
